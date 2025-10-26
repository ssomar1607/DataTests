from apscheduler.schedulers.background import BackgroundScheduler
from apscheduler.triggers.cron import CronTrigger
from sqlalchemy.orm import Session
from datetime import datetime
from backend.core.database import SessionLocal
from backend.models.test import Test, TestStatus
from backend.services.test_executor import TestExecutor
import logging

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


class TestScheduler:
    def __init__(self):
        self.scheduler = BackgroundScheduler()
        self.scheduler.start()
        logger.info("Test scheduler started")

    def schedule_test(self, test: Test):
        """Schedule a test based on its configuration"""
        if not test.schedule_enabled or test.status != TestStatus.APPROVED:
            return

        job_id = f"test_{test.id}"

        # Remove existing job if any
        if self.scheduler.get_job(job_id):
            self.scheduler.remove_job(job_id)

        # Parse schedule config
        if test.schedule_cron:
            # Use cron expression
            trigger = CronTrigger.from_crontab(test.schedule_cron)
        elif test.schedule_config:
            # Use schedule_config JSON
            config = test.schedule_config
            days = config.get("days", [])  # 0-6 for Monday-Sunday
            hours = config.get("hours", [])  # 0-23
            minutes = config.get("minutes", [])  # 0-59

            # Run on specific days, hours, and minutes
            day_of_week = ",".join(str(d) for d in days) if days else "*"
            hour = ",".join(str(h) for h in hours) if hours else "*"
            minute = ",".join(str(m) for m in minutes) if minutes else "0"

            trigger = CronTrigger(day_of_week=day_of_week, hour=hour, minute=minute)
        else:
            logger.warning(f"Test {test.id} has no valid schedule configuration")
            return

        # Add job to scheduler
        self.scheduler.add_job(
            func=self._execute_test_job,
            trigger=trigger,
            args=[test.id],
            id=job_id,
            name=f"Test: {test.name}",
            replace_existing=True
        )

        logger.info(f"Scheduled test {test.id}: {test.name}")

    def unschedule_test(self, test_id: int):
        """Remove a test from the schedule"""
        job_id = f"test_{test_id}"
        if self.scheduler.get_job(job_id):
            self.scheduler.remove_job(job_id)
            logger.info(f"Unscheduled test {test_id}")

    def _execute_test_job(self, test_id: int):
        """Execute a test (called by scheduler)"""
        db = SessionLocal()
        try:
            test = db.query(Test).filter(Test.id == test_id).first()
            if test and test.status == TestStatus.APPROVED:
                executor = TestExecutor(db)
                execution = executor.execute_test(test)
                logger.info(
                    f"Test {test_id} executed: {execution.status.value}, "
                    f"condition_met={execution.condition_met}"
                )
        except Exception as e:
            logger.error(f"Error executing test {test_id}: {str(e)}")
        finally:
            db.close()

    def reload_all_schedules(self):
        """Reload all approved tests with schedules"""
        db = SessionLocal()
        try:
            tests = db.query(Test).filter(
                Test.status == TestStatus.APPROVED,
                Test.schedule_enabled == True
            ).all()

            for test in tests:
                self.schedule_test(test)

            logger.info(f"Reloaded {len(tests)} scheduled tests")
        finally:
            db.close()

    def shutdown(self):
        """Shutdown the scheduler"""
        self.scheduler.shutdown()
        logger.info("Test scheduler shut down")


# Global scheduler instance
scheduler = TestScheduler()
