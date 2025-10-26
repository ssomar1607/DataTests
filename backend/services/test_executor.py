from sqlalchemy import create_engine, text
from sqlalchemy.orm import Session
from datetime import datetime
import time
from typing import Dict, Any, List
from cryptography.fernet import Fernet
from backend.core.config import settings
from backend.models.test import Test, TestExecution, ExecutionStatus, ConditionType
from backend.models.database import Database
from backend.services.trigger_service import TriggerService


class TestExecutor:
    def __init__(self, db: Session):
        self.db = db
        self.trigger_service = TriggerService(db)
        self.cipher = Fernet(settings.ENCRYPTION_KEY.encode())

    def _get_database_connection_string(self, database: Database) -> str:
        """Build connection string from database configuration"""
        if database.type == 'sqlite':
            return f"sqlite:///{database.database_name}"

        # Decrypt password
        decrypted_password = self.cipher.decrypt(database.password.encode()).decode()

        if database.type == 'postgresql':
            return f"postgresql://{database.username}:{decrypted_password}@{database.host}:{database.port}/{database.database_name}"
        elif database.type == 'mysql':
            return f"mysql+pymysql://{database.username}:{decrypted_password}@{database.host}:{database.port}/{database.database_name}"
        elif database.type == 'mssql':
            return f"mssql+pyodbc://{database.username}:{decrypted_password}@{database.host}:{database.port}/{database.database_name}?driver=ODBC+Driver+17+for+SQL+Server"
        elif database.type == 'odbc':
            # For ODBC, use the database_name field as the DSN (Data Source Name)
            # Format: odbc+driver://username:password@DSN
            return f"mssql+pyodbc://{database.username}:{decrypted_password}@{database.database_name}"
        else:
            raise ValueError(f"Unsupported database type: {database.type}")

    def execute_test(self, test: Test) -> TestExecution:
        """Execute a single test and return the execution record"""
        execution = TestExecution(test_id=test.id)

        try:
            # Determine which database to use
            if test.database_id:
                # Use the database specified in the test
                database = self.db.query(Database).filter(Database.id == test.database_id).first()
                if not database:
                    raise ValueError(f"Database with ID {test.database_id} not found")
                if not database.is_active:
                    raise ValueError(f"Database '{database.name}' is not active")
                db_url = self._get_database_connection_string(database)
            else:
                # Fall back to default target database
                db_url = settings.TARGET_DB_URL

            # Create connection to target database
            target_engine = create_engine(db_url)

            # Execute the query and measure time
            start_time = time.time()

            with target_engine.connect() as conn:
                result = conn.execute(text(test.sql_query))
                rows = result.fetchall()

            execution_time_ms = int((time.time() - start_time) * 1000)

            # Store results
            execution.execution_time_ms = execution_time_ms
            execution.row_count = len(rows)

            # Convert rows to JSON-serializable format
            if rows:
                columns = list(result.keys())
                execution.result_data = {
                    "columns": columns,
                    "rows": [dict(zip(columns, row)) for row in rows[:100]]  # Limit to first 100 rows
                }
            else:
                execution.result_data = {"columns": [], "rows": []}

            # Evaluate condition
            condition_met = self._evaluate_condition(
                test.condition_type,
                test.condition_value,
                execution.row_count,
                execution.result_data
            )

            execution.condition_met = condition_met
            execution.status = ExecutionStatus.SUCCESS if condition_met else ExecutionStatus.FAILED

            # Execute triggers based on condition result
            triggers_executed = []
            if condition_met and test.trigger_on_success:
                triggers_executed = self.trigger_service.execute_triggers(
                    test.trigger_on_success,
                    test,
                    execution
                )
            elif not condition_met and test.trigger_on_failure:
                triggers_executed = self.trigger_service.execute_triggers(
                    test.trigger_on_failure,
                    test,
                    execution
                )

            execution.triggers_executed = triggers_executed

        except Exception as e:
            execution.status = ExecutionStatus.ERROR
            execution.error_message = str(e)
            execution.condition_met = False

        finally:
            self.db.add(execution)
            self.db.commit()
            self.db.refresh(execution)

        return execution

    def _evaluate_condition(
        self,
        condition_type: ConditionType,
        condition_value: str,
        row_count: int,
        result_data: Dict[str, Any]
    ) -> bool:
        """Evaluate if the condition is met"""
        try:
            if condition_type == ConditionType.ROW_COUNT_GT:
                return row_count > int(condition_value)

            elif condition_type == ConditionType.ROW_COUNT_LT:
                return row_count < int(condition_value)

            elif condition_type == ConditionType.ROW_COUNT_EQ:
                return row_count == int(condition_value)

            elif condition_type == ConditionType.NO_ROWS:
                return row_count == 0

            elif condition_type == ConditionType.HAS_ROWS:
                return row_count > 0

            elif condition_type == ConditionType.VALUE_EQUALS:
                # Check if first row, first column equals the value
                if result_data.get("rows"):
                    first_value = str(list(result_data["rows"][0].values())[0])
                    return first_value == condition_value
                return False

            elif condition_type == ConditionType.VALUE_CONTAINS:
                # Check if first row, first column contains the value
                if result_data.get("rows"):
                    first_value = str(list(result_data["rows"][0].values())[0])
                    return condition_value in first_value
                return False

            return False

        except Exception:
            return False
