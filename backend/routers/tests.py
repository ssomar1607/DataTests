from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List, Optional
from datetime import datetime
from backend.core.database import get_db
from backend.core.auth import get_current_user, get_current_admin_user
from backend.models.user import User
from backend.models.test import Test, TestStatus, TestExecution
from backend.schemas.test import TestCreate, TestUpdate, TestResponse, TestExecutionResponse
from backend.services.test_executor import TestExecutor
from backend.services.scheduler import scheduler

router = APIRouter(prefix="/tests", tags=["Tests"])


@router.post("/", response_model=TestResponse, status_code=status.HTTP_201_CREATED)
def create_test(
    test_data: TestCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Create a new test (requires user authentication)"""
    new_test = Test(
        name=test_data.name,
        description=test_data.description,
        sql_query=test_data.sql_query,
        condition_type=test_data.condition_type,
        condition_value=test_data.condition_value,
        tags=test_data.tags if test_data.tags else [],
        category=test_data.category,
        database_id=test_data.database_id,
        schedule_enabled=test_data.schedule_enabled,
        schedule_config=test_data.schedule_config.dict() if test_data.schedule_config else None,
        trigger_on_success=[t.dict() for t in test_data.trigger_on_success] if test_data.trigger_on_success else None,
        trigger_on_failure=[t.dict() for t in test_data.trigger_on_failure] if test_data.trigger_on_failure else None,
        status=TestStatus.PENDING,
        created_by=current_user.id
    )

    db.add(new_test)
    db.commit()
    db.refresh(new_test)

    return new_test


@router.get("/", response_model=List[TestResponse])
def list_tests(
    status: Optional[TestStatus] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """List all tests (filter by status if provided)"""
    query = db.query(Test)

    if status:
        query = query.filter(Test.status == status)

    # Non-admin users only see their own tests and approved tests
    if not current_user.is_admin:
        query = query.filter(
            (Test.created_by == current_user.id) | (Test.status == TestStatus.APPROVED)
        )

    tests = query.order_by(Test.created_at.desc()).all()
    return tests


@router.get("/{test_id}", response_model=TestResponse)
def get_test(
    test_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get a specific test by ID"""
    test = db.query(Test).filter(Test.id == test_id).first()

    if not test:
        raise HTTPException(status_code=404, detail="Test not found")

    # Check permissions
    if not current_user.is_admin and test.created_by != current_user.id and test.status != TestStatus.APPROVED:
        raise HTTPException(status_code=403, detail="Not authorized to view this test")

    return test


@router.put("/{test_id}", response_model=TestResponse)
def update_test(
    test_id: int,
    test_data: TestUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Update a test (creator can update pending/rejected tests)"""
    test = db.query(Test).filter(Test.id == test_id).first()

    if not test:
        raise HTTPException(status_code=404, detail="Test not found")

    # Only creator can update, and only if pending or rejected
    if test.created_by != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized to update this test")

    if test.status not in [TestStatus.PENDING, TestStatus.REJECTED]:
        raise HTTPException(status_code=400, detail="Cannot update approved or archived tests")

    # Update fields
    update_data = test_data.dict(exclude_unset=True)
    for field, value in update_data.items():
        if field == "schedule_config" and value is not None:
            value = value.dict()
        elif field in ["trigger_on_success", "trigger_on_failure"] and value is not None:
            value = [t.dict() for t in value]
        elif field == "tags" and value is None:
            value = []
        setattr(test, field, value)

    # Reset status to pending if it was rejected
    if test.status == TestStatus.REJECTED:
        test.status = TestStatus.PENDING

    db.commit()
    db.refresh(test)

    return test


@router.post("/{test_id}/approve", response_model=TestResponse)
def approve_test(
    test_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_admin_user)
):
    """Approve a test (admin only)"""
    test = db.query(Test).filter(Test.id == test_id).first()

    if not test:
        raise HTTPException(status_code=404, detail="Test not found")

    if test.status != TestStatus.PENDING:
        raise HTTPException(status_code=400, detail="Only pending tests can be approved")

    test.status = TestStatus.APPROVED
    test.approved_by = current_user.id
    test.approved_at = datetime.utcnow()

    db.commit()
    db.refresh(test)

    # Schedule the test if scheduling is enabled
    if test.schedule_enabled:
        scheduler.schedule_test(test)

    return test


@router.post("/{test_id}/reject", response_model=TestResponse)
def reject_test(
    test_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_admin_user)
):
    """Reject a test (admin only)"""
    test = db.query(Test).filter(Test.id == test_id).first()

    if not test:
        raise HTTPException(status_code=404, detail="Test not found")

    if test.status != TestStatus.PENDING:
        raise HTTPException(status_code=400, detail="Only pending tests can be rejected")

    test.status = TestStatus.REJECTED
    db.commit()
    db.refresh(test)

    return test


@router.post("/{test_id}/archive", response_model=TestResponse)
def archive_test(
    test_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_admin_user)
):
    """Archive a test (admin only)"""
    test = db.query(Test).filter(Test.id == test_id).first()

    if not test:
        raise HTTPException(status_code=404, detail="Test not found")

    test.status = TestStatus.ARCHIVED

    # Unschedule if it was scheduled
    scheduler.unschedule_test(test_id)

    db.commit()
    db.refresh(test)

    return test


@router.delete("/{test_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_test(
    test_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_admin_user)
):
    """Delete a test (admin only)"""
    test = db.query(Test).filter(Test.id == test_id).first()

    if not test:
        raise HTTPException(status_code=404, detail="Test not found")

    # Unschedule if it was scheduled
    scheduler.unschedule_test(test_id)

    db.delete(test)
    db.commit()

    return None


@router.post("/{test_id}/execute", response_model=TestExecutionResponse)
def execute_test(
    test_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Manually execute a test"""
    test = db.query(Test).filter(Test.id == test_id).first()

    if not test:
        raise HTTPException(status_code=404, detail="Test not found")

    # Only approved tests can be executed
    if test.status != TestStatus.APPROVED:
        raise HTTPException(status_code=400, detail="Only approved tests can be executed")

    # Execute the test
    executor = TestExecutor(db)
    execution = executor.execute_test(test)

    return execution


@router.get("/{test_id}/executions", response_model=List[TestExecutionResponse])
def get_test_executions(
    test_id: int,
    limit: int = 50,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get execution history for a test"""
    test = db.query(Test).filter(Test.id == test_id).first()

    if not test:
        raise HTTPException(status_code=404, detail="Test not found")

    # Check permissions
    if not current_user.is_admin and test.created_by != current_user.id and test.status != TestStatus.APPROVED:
        raise HTTPException(status_code=403, detail="Not authorized to view this test")

    executions = db.query(TestExecution).filter(
        TestExecution.test_id == test_id
    ).order_by(TestExecution.executed_at.desc()).limit(limit).all()

    return executions
