from sqlalchemy import create_engine, text
from sqlalchemy.orm import Session
from typing import List, Dict, Any
import asyncio
import aiosmtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from backend.core.config import settings
from backend.models.test import Test, TestExecution


class TriggerService:
    def __init__(self, db: Session):
        self.db = db

    def execute_triggers(
        self,
        triggers: List[Dict[str, Any]],
        test: Test,
        execution: TestExecution
    ) -> List[Dict[str, Any]]:
        """Execute all triggers and return execution log"""
        executed = []

        for trigger in triggers:
            trigger_type = trigger.get("type")
            trigger_config = trigger.get("config", {})

            try:
                if trigger_type == "sql_query":
                    result = self._execute_sql_trigger(trigger_config)
                    executed.append({
                        "type": trigger_type,
                        "status": "success",
                        "result": result
                    })

                elif trigger_type == "email":
                    result = self._execute_email_trigger(trigger_config, test, execution)
                    executed.append({
                        "type": trigger_type,
                        "status": "success",
                        "result": result
                    })

                elif trigger_type == "webhook":
                    result = self._execute_webhook_trigger(trigger_config, test, execution)
                    executed.append({
                        "type": trigger_type,
                        "status": "success",
                        "result": result
                    })

            except Exception as e:
                executed.append({
                    "type": trigger_type,
                    "status": "error",
                    "error": str(e)
                })

        return executed

    def _execute_sql_trigger(self, config: Dict[str, Any]) -> str:
        """Execute an SQL query as a trigger"""
        query = config.get("query")
        if not query:
            raise ValueError("No query specified in SQL trigger")

        target_engine = create_engine(settings.TARGET_DB_URL)
        with target_engine.connect() as conn:
            result = conn.execute(text(query))
            conn.commit()
            return f"Query executed, {result.rowcount} rows affected"

    def _execute_email_trigger(
        self,
        config: Dict[str, Any],
        test: Test,
        execution: TestExecution
    ) -> str:
        """Send an email notification"""
        to_email = config.get("to")
        subject = config.get("subject", f"Test Alert: {test.name}")
        body_template = config.get("body", "Test {test_name} has {status}")

        if not to_email:
            raise ValueError("No recipient email specified")

        # Format the body with test details
        body = body_template.format(
            test_name=test.name,
            status="passed" if execution.condition_met else "failed",
            row_count=execution.row_count or 0,
            execution_time=execution.execution_time_ms or 0
        )

        # Send email synchronously (in production, use background tasks)
        try:
            asyncio.run(self._send_email_async(to_email, subject, body))
            return f"Email sent to {to_email}"
        except Exception as e:
            raise Exception(f"Failed to send email: {str(e)}")

    async def _send_email_async(self, to_email: str, subject: str, body: str):
        """Send email asynchronously"""
        if not settings.SMTP_USER or not settings.SMTP_PASSWORD:
            raise ValueError("SMTP credentials not configured")

        message = MIMEMultipart()
        message["From"] = settings.SMTP_FROM or settings.SMTP_USER
        message["To"] = to_email
        message["Subject"] = subject
        message.attach(MIMEText(body, "plain"))

        async with aiosmtplib.SMTP(
            hostname=settings.SMTP_HOST,
            port=settings.SMTP_PORT,
            use_tls=False,
            start_tls=True
        ) as smtp:
            await smtp.login(settings.SMTP_USER, settings.SMTP_PASSWORD)
            await smtp.send_message(message)

    def _execute_webhook_trigger(
        self,
        config: Dict[str, Any],
        test: Test,
        execution: TestExecution
    ) -> str:
        """Call a webhook URL"""
        import requests

        url = config.get("url")
        method = config.get("method", "POST").upper()

        if not url:
            raise ValueError("No webhook URL specified")

        payload = {
            "test_id": test.id,
            "test_name": test.name,
            "execution_id": execution.id,
            "status": execution.status.value,
            "condition_met": execution.condition_met,
            "row_count": execution.row_count,
            "executed_at": execution.executed_at.isoformat()
        }

        response = requests.request(method, url, json=payload, timeout=30)
        response.raise_for_status()

        return f"Webhook called: {response.status_code}"
