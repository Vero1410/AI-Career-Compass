#!/usr/bin/env python3
"""
Apply database migrations for skill assessment system
"""
import psycopg2
import os
import sys
from pathlib import Path

# Database connection parameters
DB_HOST = os.getenv('DB_HOST', 'localhost')
DB_PORT = os.getenv('DB_PORT', '5432')
DB_NAME = os.getenv('DB_NAME', 'postgres')
DB_USER = os.getenv('DB_USER', 'postgres')
DB_PASSWORD = os.getenv('DB_PASSWORD', 'postgres')

def apply_migration():
    """Apply the skill assessment migration"""
    try:
        # Get migration file path
        current_dir = Path(__file__).parent
        migration_file = current_dir / '002_skill_assessment.sql'
        
        if not migration_file.exists():
            print(f"Migration file not found: {migration_file}")
            return False
        
        # Read migration file
        with open(migration_file, 'r') as f:
            migration_sql = f.read()
        
        # Connect to database
        conn = psycopg2.connect(
            host=DB_HOST,
            port=DB_PORT,
            database=DB_NAME,
            user=DB_USER,
            password=DB_PASSWORD
        )
        
        cur = conn.cursor()
        
        # Execute migration
        cur.execute(migration_sql)
        conn.commit()
        
        print("✅ Migration applied successfully!")
        cur.close()
        conn.close()
        return True
        
    except Exception as e:
        print(f"❌ Migration failed: {e}")
        return False

if __name__ == "__main__":
    success = apply_migration()
    sys.exit(0 if success else 1)
