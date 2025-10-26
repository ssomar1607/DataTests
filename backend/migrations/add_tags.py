"""
Migration script to add tags column to tests table
Run this if you have an existing database without the tags column

Usage:
    python -m backend.migrations.add_tags
"""

from sqlalchemy import create_engine, text
from backend.core.config import settings

def migrate():
    """Add tags column to tests table"""
    engine = create_engine(settings.DATABASE_URL)

    with engine.connect() as conn:
        # Check if column exists
        result = conn.execute(text("""
            SELECT COUNT(*)
            FROM pragma_table_info('tests')
            WHERE name='tags'
        """))

        column_exists = result.scalar() > 0

        if column_exists:
            print("✓ Tags column already exists")
            return

        # Add the column
        print("Adding tags column to tests table...")
        conn.execute(text("""
            ALTER TABLE tests
            ADD COLUMN tags JSON
        """))
        conn.commit()
        print("✓ Tags column added successfully")

if __name__ == "__main__":
    migrate()
