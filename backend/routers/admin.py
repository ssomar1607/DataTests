from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from backend.core.database import get_db
from backend.core.auth import get_current_user, admin_required
from backend.core.config import settings
from backend.models.user import User
from backend.models.database import Database, Category
from backend.schemas.database import (
    DatabaseCreate,
    DatabaseUpdate,
    DatabaseResponse,
    CategoryCreate,
    CategoryUpdate,
    CategoryResponse,
    DatabaseTestResponse,
)
from sqlalchemy import create_engine, text
from cryptography.fernet import Fernet

router = APIRouter(prefix="/admin", tags=["Admin"])

# Encryption cipher for database passwords
cipher = Fernet(settings.ENCRYPTION_KEY.encode())


def encrypt_password(password: str) -> str:
    """Encrypt database password"""
    if not password:
        return ""
    return cipher.encrypt(password.encode()).decode()


def decrypt_password(encrypted: str) -> str:
    """Decrypt database password"""
    if not encrypted:
        return ""
    return cipher.decrypt(encrypted.encode()).decode()


# ==================== DATABASE ENDPOINTS ====================

@router.get("/databases", response_model=List[DatabaseResponse])
def get_databases(
    db: Session = Depends(get_db),
    current_user: User = Depends(admin_required)
):
    """Get all database configurations (admin only)"""
    return db.query(Database).all()


@router.post("/databases", response_model=DatabaseResponse)
def create_database(
    database: DatabaseCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(admin_required)
):
    """Create a new database configuration (admin only)"""
    # Check if name already exists
    existing = db.query(Database).filter(Database.name == database.name).first()
    if existing:
        raise HTTPException(status_code=400, detail="Database name already exists")

    db_dict = database.dict()
    # Encrypt password if provided
    if db_dict.get('password'):
        db_dict['password'] = encrypt_password(db_dict['password'])

    db_database = Database(**db_dict)
    db.add(db_database)
    db.commit()
    db.refresh(db_database)
    return db_database


@router.get("/databases/{database_id}", response_model=DatabaseResponse)
def get_database(
    database_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(admin_required)
):
    """Get a specific database configuration (admin only)"""
    database = db.query(Database).filter(Database.id == database_id).first()
    if not database:
        raise HTTPException(status_code=404, detail="Database not found")
    return database


@router.put("/databases/{database_id}", response_model=DatabaseResponse)
def update_database(
    database_id: int,
    database_update: DatabaseUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(admin_required)
):
    """Update a database configuration (admin only)"""
    database = db.query(Database).filter(Database.id == database_id).first()
    if not database:
        raise HTTPException(status_code=404, detail="Database not found")

    update_data = database_update.dict(exclude_unset=True)

    # Encrypt password if being updated
    if 'password' in update_data and update_data['password']:
        update_data['password'] = encrypt_password(update_data['password'])

    for field, value in update_data.items():
        setattr(database, field, value)

    db.commit()
    db.refresh(database)
    return database


@router.delete("/databases/{database_id}")
def delete_database(
    database_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(admin_required)
):
    """Delete a database configuration (admin only)"""
    database = db.query(Database).filter(Database.id == database_id).first()
    if not database:
        raise HTTPException(status_code=404, detail="Database not found")

    # Check if any tests are using this database
    if database.tests:
        raise HTTPException(
            status_code=400,
            detail=f"Cannot delete database. {len(database.tests)} test(s) are using it."
        )

    db.delete(database)
    db.commit()
    return {"message": "Database deleted successfully"}


@router.post("/databases/{database_id}/test", response_model=DatabaseTestResponse)
def test_database_connection(
    database_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(admin_required)
):
    """Test a database connection (admin only)"""
    database = db.query(Database).filter(Database.id == database_id).first()
    if not database:
        raise HTTPException(status_code=404, detail="Database not found")

    try:
        # Build connection string
        if database.connection_string:
            conn_str = database.connection_string
        else:
            password = decrypt_password(database.password) if database.password else ""

            if database.type == "sqlite":
                conn_str = f"sqlite:///{database.database_name}"
            elif database.type == "postgresql":
                conn_str = f"postgresql://{database.username}:{password}@{database.host}:{database.port}/{database.database_name}"
            elif database.type == "mysql":
                conn_str = f"mysql+pymysql://{database.username}:{password}@{database.host}:{database.port}/{database.database_name}"
            elif database.type == "mssql":
                conn_str = f"mssql+pyodbc://{database.username}:{password}@{database.host}:{database.port}/{database.database_name}?driver=ODBC+Driver+17+for+SQL+Server"
            elif database.type == "odbc":
                # For ODBC, use database_name as DSN
                conn_str = f"mssql+pyodbc://{database.username}:{password}@{database.database_name}"
            else:
                return DatabaseTestResponse(success=False, message="Unsupported database type")

        # Try to connect
        engine = create_engine(conn_str)
        with engine.connect() as conn:
            conn.execute(text("SELECT 1"))

        return DatabaseTestResponse(success=True, message="Connection successful")
    except Exception as e:
        return DatabaseTestResponse(success=False, message=f"Connection failed: {str(e)}")


# ==================== CATEGORY ENDPOINTS ====================

@router.get("/categories", response_model=List[CategoryResponse])
def get_categories(
    db: Session = Depends(get_db),
    current_user: User = Depends(admin_required)
):
    """Get all categories (admin only)"""
    return db.query(Category).all()


@router.post("/categories", response_model=CategoryResponse)
def create_category(
    category: CategoryCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(admin_required)
):
    """Create a new category (admin only)"""
    # Check if name already exists
    existing = db.query(Category).filter(Category.name == category.name).first()
    if existing:
        raise HTTPException(status_code=400, detail="Category name already exists")

    db_category = Category(**category.dict())
    db.add(db_category)
    db.commit()
    db.refresh(db_category)
    return db_category


@router.put("/categories/{category_id}", response_model=CategoryResponse)
def update_category(
    category_id: int,
    category_update: CategoryUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(admin_required)
):
    """Update a category (admin only)"""
    category = db.query(Category).filter(Category.id == category_id).first()
    if not category:
        raise HTTPException(status_code=404, detail="Category not found")

    update_data = category_update.dict(exclude_unset=True)
    for field, value in update_data.items():
        setattr(category, field, value)

    db.commit()
    db.refresh(category)
    return category


@router.delete("/categories/{category_id}")
def delete_category(
    category_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(admin_required)
):
    """Delete a category (admin only)"""
    category = db.query(Category).filter(Category.id == category_id).first()
    if not category:
        raise HTTPException(status_code=404, detail="Category not found")

    db.delete(category)
    db.commit()
    return {"message": "Category deleted successfully"}
