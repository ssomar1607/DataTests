from sqlalchemy import Column, Integer, String, Text, Boolean, DateTime, ForeignKey, Enum, JSON
from sqlalchemy.orm import relationship
from datetime import datetime
import enum
from backend.core.database import Base


class TestStatus(str, enum.Enum):
    PENDING = "pending"
    APPROVED = "approved"
    REJECTED = "rejected"
    ARCHIVED = "archived"


class ConditionType(str, enum.Enum):
    ROW_COUNT_GT = "row_count_gt"
    ROW_COUNT_LT = "row_count_lt"
    ROW_COUNT_EQ = "row_count_eq"
    VALUE_EQUALS = "value_equals"
    VALUE_CONTAINS = "value_contains"
    NO_ROWS = "no_rows"
    HAS_ROWS = "has_rows"


class TriggerType(str, enum.Enum):
    SQL_QUERY = "sql_query"
    EMAIL = "email"
    WEBHOOK = "webhook"


class ExecutionStatus(str, enum.Enum):
    SUCCESS = "success"
    FAILED = "failed"
    ERROR = "error"


class Test(Base):
    __tablename__ = "tests"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(200), nullable=False)
    description = Column(Text)
    sql_query = Column(Text, nullable=False)
    tags = Column(JSON)  # List of tags as JSON array
    category = Column(String(100))  # Test category (Critical, Nightly, Database, etc.)
    database_id = Column(Integer, ForeignKey("databases.id"), nullable=True)  # Link to database

    # Scheduling
    schedule_enabled = Column(Boolean, default=False)
    schedule_cron = Column(String(100))  # Cron expression or JSON for complex scheduling
    schedule_config = Column(JSON)  # days, hours, frequency as JSON

    # Condition
    condition_type = Column(Enum(ConditionType), nullable=False)
    condition_value = Column(String(500))  # The value to compare against

    # Triggers
    trigger_on_success = Column(JSON)  # List of triggers when condition succeeds
    trigger_on_failure = Column(JSON)  # List of triggers when condition fails

    # Status and approval
    status = Column(Enum(TestStatus), default=TestStatus.PENDING)
    created_by = Column(Integer, ForeignKey("users.id"), nullable=False)
    approved_by = Column(Integer, ForeignKey("users.id"), nullable=True)
    approved_at = Column(DateTime, nullable=True)

    # Timestamps
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationships
    created_by_user = relationship("User", back_populates="created_tests", foreign_keys=[created_by])
    approved_by_user = relationship("User", back_populates="approved_tests", foreign_keys=[approved_by])
    executions = relationship("TestExecution", back_populates="test", cascade="all, delete-orphan")
    database = relationship("Database", backref="tests", foreign_keys=[database_id])


class TestExecution(Base):
    __tablename__ = "test_executions"

    id = Column(Integer, primary_key=True, index=True)
    test_id = Column(Integer, ForeignKey("tests.id"), nullable=False)

    # Execution details
    executed_at = Column(DateTime, default=datetime.utcnow, index=True)
    execution_time_ms = Column(Integer)  # How long the query took

    # Results
    status = Column(Enum(ExecutionStatus), nullable=False)
    condition_met = Column(Boolean)  # Was the condition satisfied?
    row_count = Column(Integer)
    result_data = Column(JSON)  # Store query results as JSON
    error_message = Column(Text)

    # Trigger execution
    triggers_executed = Column(JSON)  # Log which triggers were executed

    # Relationships
    test = relationship("Test", back_populates="executions")


class TestResult(Base):
    """Stores historical aggregated results for KPI dashboard"""
    __tablename__ = "test_results"

    id = Column(Integer, primary_key=True, index=True)
    date = Column(DateTime, index=True, nullable=False)
    total_executions = Column(Integer, default=0)
    successful_executions = Column(Integer, default=0)
    failed_executions = Column(Integer, default=0)
    error_executions = Column(Integer, default=0)
    created_at = Column(DateTime, default=datetime.utcnow)
