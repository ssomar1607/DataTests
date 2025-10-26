#!/usr/bin/env python3
import sqlite3
import sys
import os

def add_category_column():
    """Add category column to tests table"""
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

        # Check if column already exists
        cursor.execute("PRAGMA table_info(tests)")
        columns = [column[1] for column in cursor.fetchall()]

        if 'category' not in columns:
            print("Adding 'category' column to tests table...")
            cursor.execute("ALTER TABLE tests ADD COLUMN category VARCHAR(100)")
            conn.commit()
            print("✓ Successfully added 'category' column")
        else:
            print("'category' column already exists, skipping")

        conn.close()
        return True
    except Exception as e:
        print(f"Error adding category column: {e}")
        return False

if __name__ == "__main__":
    success = add_category_column()
    sys.exit(0 if success else 1)
