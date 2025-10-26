from pydantic import BaseModel
from datetime import datetime
from typing import Optional, List, Dict, Any
from backend.models.test import TestStatus, ConditionType, ExecutionStatus


class TriggerConfig(BaseModel):
    type: str  # sql_query, email, webhook
    config: Dict[str, Any]  # Flexible config for different trigger types


class ScheduleConfig(BaseModel):
    days: List[int]  # 0-6 for Monday-Sunday
    hours: List[int]  # 0-23
    frequency_minutes: Optional[int] = None  # Run every X minutes


class TestBase(BaseModel):
    name: str
    description: Optional[str] = None
    sql_query: str
    condition_type: ConditionType
    condition_value: Optional[str] = None
    tags: Optional[List[str]] = []
    category: Optional[str] = None
    database_id: Optional[int] = None


class TestCreate(TestBase):
    schedule_enabled: bool = False
    schedule_config: Optional[ScheduleConfig] = None
    trigger_on_success: Optional[List[TriggerConfig]] = None
    trigger_on_failure: Optional[List[TriggerConfig]] = None


class TestUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    sql_query: Optional[str] = None
    condition_type: Optional[ConditionType] = None
    condition_value: Optional[str] = None
    tags: Optional[List[str]] = None
    category: Optional[str] = None
    database_id: Optional[int] = None
    schedule_enabled: Optional[bool] = None
    schedule_config: Optional[ScheduleConfig] = None
    trigger_on_success: Optional[List[TriggerConfig]] = None
    trigger_on_failure: Optional[List[TriggerConfig]] = None


class TestResponse(TestBase):
    id: int
    status: TestStatus
    schedule_enabled: bool
    schedule_config: Optional[Dict[str, Any]] = None
    trigger_on_success: Optional[List[Dict[str, Any]]] = None
    trigger_on_failure: Optional[List[Dict[str, Any]]] = None
    created_by: int
    approved_by: Optional[int] = None
    approved_at: Optional[datetime] = None
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class TestExecutionResponse(BaseModel):
    id: int
    test_id: int
    test_name: Optional[str] = None
    executed_at: datetime
    execution_time_ms: Optional[int]
    status: ExecutionStatus
    condition_met: Optional[bool]
    row_count: Optional[int]
    result_data: Optional[Dict[str, Any]]
    error_message: Optional[str]
    triggers_executed: Optional[List[Dict[str, Any]]]

    class Config:
        from_attributes = True


class DashboardKPI(BaseModel):
    period: str  # "24h", "7d", "30d", "6m"
    total_executions: int
    successful_executions: int
    failed_executions: int
    error_executions: int
    success_rate: float
