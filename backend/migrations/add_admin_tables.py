#!/usr/bin/env python3
import sqlite3
import sys
import os

def add_admin_tables():
    """Add databases and categories tables, and database_id to tests table"""
    # Try multiple possible database locations
    possible_paths = [
        os.path.join(os.path.dirname(__file__), '..', '..', 'datatest.db'),
        os.path.join(os.path.dirname(__file__), '..', 'datatest.db'),
        'datatest.db',
    ]

    db_path = None
    for path in possible_paths:
        if os.path.exists(path) and os.path.getsize(path) > 0:
            db_path = path
            break

    if not db_path:
        print("Could not find database file")
        return False

    print(f"Using database: {db_path}")

    try:
        conn = sqlite3.connect(db_path)
        cursor = conn.cursor()

        # Create databases table
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS databases (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name VARCHAR(200) NOT NULL UNIQUE,
                type VARCHAR(50) NOT NULL,
                host VARCHAR(200),
                port INTEGER,
                username VARCHAR(200),
                password TEXT,
                database_name VARCHAR(200),
                connection_string TEXT,
                is_active BOOLEAN DEFAULT 1,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        """)
        print("✓ Created 'databases' table")

        # Create categories table
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS categories (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name VARCHAR(100) NOT NULL UNIQUE,
                description TEXT,
                color VARCHAR(7),
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        """)
        print("✓ Created 'categories' table")

        # Add database_id column to tests table if it doesn't exist
        cursor.execute("PRAGMA table_info(tests)")
        columns = [column[1] for column in cursor.fetchall()]

        if 'database_id' not in columns:
            print("Adding 'database_id' column to tests table...")
            cursor.execute("ALTER TABLE tests ADD COLUMN database_id INTEGER REFERENCES databases(id)")
            print("✓ Successfully added 'database_id' column")
        else:
            print("'database_id' column already exists, skipping")

        # Insert default categories
        default_categories = [
            ("Critical", "Critical tests that must pass", "#ff1744"),
            ("Nightly", "Tests run during nightly builds", "#00e5ff"),
            ("Database", "Database integrity tests", "#9c27b0"),
            ("API", "API validation tests", "#00ff88"),
            ("Performance", "Performance and load tests", "#ffaa00"),
            ("Security", "Security and compliance tests", "#f44336"),
        ]

        for name, desc, color in default_categories:
            cursor.execute(
                "INSERT OR IGNORE INTO categories (name, description, color) VALUES (?, ?, ?)",
                (name, desc, color)
            )
        print("✓ Inserted default categories")

        conn.commit()
        conn.close()
        print("\n✓ Migration completed successfully")
        return True
    except Exception as e:
        print(f"Error during migration: {e}")
        return False

if __name__ == "__main__":
    success = add_admin_tables()
    sys.exit(0 if success else 1)
