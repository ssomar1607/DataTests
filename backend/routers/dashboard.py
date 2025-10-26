from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func
from datetime import datetime, timedelta
from typing import List
from backend.core.database import get_db
from backend.core.auth import get_current_user
from backend.models.user import User
from backend.models.test import TestExecution, ExecutionStatus, Test
from backend.schemas.test import DashboardKPI, TestExecutionResponse

router = APIRouter(prefix="/dashboard", tags=["Dashboard"])


@router.get("/kpis", response_model=List[DashboardKPI])
def get_dashboard_kpis(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get KPIs for different time periods"""
    now = datetime.utcnow()
    periods = {
        "24h": now - timedelta(hours=24),
        "7d": now - timedelta(days=7),
        "30d": now - timedelta(days=30),
        "6m": now - timedelta(days=180)
    }

    kpis = []

    for period_name, start_date in periods.items():
        # Query executions in this period
        executions = db.query(TestExecution).filter(
            TestExecution.executed_at >= start_date
        ).all()

        total = len(executions)
        successful = sum(1 for e in executions if e.status == ExecutionStatus.SUCCESS)
        failed = sum(1 for e in executions if e.status == ExecutionStatus.FAILED)
        errors = sum(1 for e in executions if e.status == ExecutionStatus.ERROR)

        success_rate = (successful / total * 100) if total > 0 else 0

        kpis.append(DashboardKPI(
            period=period_name,
            total_executions=total,
            successful_executions=successful,
            failed_executions=failed,
            error_executions=errors,
            success_rate=round(success_rate, 2)
        ))

    return kpis


@router.get("/recent-executions", response_model=List[TestExecutionResponse])
def get_recent_executions(
    limit: int = 20,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get most recent test executions"""
    query = db.query(TestExecution).join(Test)

    # Non-admin users only see executions from their tests and approved tests
    if not current_user.is_admin:
        query = query.filter(
            (Test.created_by == current_user.id) | (Test.status == "approved")
        )

    executions = query.order_by(TestExecution.executed_at.desc()).limit(limit).all()

    # Add test names to response
    result = []
    for execution in executions:
        execution_dict = {
            "id": execution.id,
            "test_id": execution.test_id,
            "test_name": execution.test.name if execution.test else None,
            "executed_at": execution.executed_at,
            "execution_time_ms": execution.execution_time_ms,
            "status": execution.status,
            "condition_met": execution.condition_met,
            "row_count": execution.row_count,
            "result_data": execution.result_data,
            "error_message": execution.error_message,
            "triggers_executed": execution.triggers_executed,
        }
        result.append(execution_dict)

    return result
