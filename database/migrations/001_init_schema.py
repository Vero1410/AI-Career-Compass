"""
Migration script to initialize database
Run: python migrations/init_db.py
"""

import psycopg2
import psycopg2.extras
import os
from dotenv import load_dotenv

load_dotenv()

DATABASE_URL = os.getenv('DATABASE_URL', 'postgresql://postgres:password@localhost:5432/ai_career_compass')

def init_database():
    """Initialize database schema"""
    
    try:
        # Connect to database
        conn = psycopg2.connect(DATABASE_URL)
        cursor = conn.cursor()
        
        print("🔄 Creating database schema...")
        
        # Read schema file
        schema_path = os.path.join(os.path.dirname(__file__), '../schema.sql')
        with open(schema_path, 'r') as f:
            schema = f.read()
        
        # Execute schema
        cursor.execute(schema)
        conn.commit()
        
        print("✅ Database schema created successfully")
        
        cursor.close()
        conn.close()
        
    except Exception as e:
        print(f"❌ Error initializing database: {e}")
        raise

if __name__ == '__main__':
    init_database()
