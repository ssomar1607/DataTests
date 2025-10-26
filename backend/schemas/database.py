from pydantic import BaseModel
from datetime import datetime
from typing import Optional


class DatabaseBase(BaseModel):
    name: str
    type: str  # postgresql, mysql, sqlite, mssql
    host: Optional[str] = None
    port: Optional[int] = None
    username: Optional[str] = None
    database_name: Optional[str] = None
    connection_string: Optional[str] = None
    is_active: bool = True


class DatabaseCreate(DatabaseBase):
    password: Optional[str] = None


class DatabaseUpdate(BaseModel):
    name: Optional[str] = None
    type: Optional[str] = None
    host: Optional[str] = None
    port: Optional[int] = None
    username: Optional[str] = None
    password: Optional[str] = None
    database_name: Optional[str] = None
    connection_string: Optional[str] = None
    is_active: Optional[bool] = None


class DatabaseResponse(DatabaseBase):
    id: int
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class CategoryBase(BaseModel):
    name: str
    description: Optional[str] = None
    color: Optional[str] = None


class CategoryCreate(CategoryBase):
    pass


class CategoryUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    color: Optional[str] = None


class CategoryResponse(CategoryBase):
    id: int
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class DatabaseTestResponse(BaseModel):
    success: bool
    message: str
