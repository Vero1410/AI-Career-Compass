"""
Seed sample data for testing
Run: python seeds/seed_data.py
"""

import psycopg2
import json
from datetime import datetime
import os
from dotenv import load_dotenv

load_dotenv()

DATABASE_URL = os.getenv('DATABASE_URL', 'postgresql://postgres:password@localhost:5432/ai_career_compass')

def seed_data():
    """Seed sample data"""
    
    try:
        conn = psycopg2.connect(DATABASE_URL)
        cursor = conn.cursor()
        
        print("🌱 Seeding sample data...")
        
        # Insert sample users
        users_data = [
            ('john@example.com', 'password123', 'John Doe', '+1234567890', 'Aspiring developer',
             json.dumps({'analytical': 0.8, 'creative': 0.6}), ['technology', 'coding']),
            ('jane@example.com', 'password456', 'Jane Smith', '+0987654321', 'Data enthusiast',
             json.dumps({'analytical': 0.9, 'creative': 0.5}), ['data', 'analytics', 'research']),
        ]
        
        for email, pwd, name, phone, bio, traits, interests in users_data:
            cursor.execute(
                """INSERT INTO users (email, password, full_name, phone, bio, personality_traits, interests)
                   VALUES (%s, %s, %s, %s, %s, %s, %s)
                   ON CONFLICT (email) DO NOTHING""",
                (email, pwd, name, phone, bio, traits, interests)
            )
        
        conn.commit()
        print("✅ Sample users created")
        
        # Insert sample user skills
        cursor.execute("SELECT id FROM users WHERE email = 'john@example.com'")
        john_id = cursor.fetchone()[0]
        
        skills_to_add = [
            (john_id, 'Python', 'intermediate'),
            (john_id, 'JavaScript', 'beginner'),
            (john_id, 'Git', 'advanced'),
        ]
        
        for user_id, skill_name, level in skills_to_add:
            cursor.execute(
                "SELECT id FROM skills WHERE name = %s",
                (skill_name,)
            )
            skill_id = cursor.fetchone()[0]
            
            cursor.execute(
                """INSERT INTO user_skills (user_id, skill_id, skill_name, proficiency_level)
                   VALUES (%s, %s, %s, %s)
                   ON CONFLICT (user_id, skill_id) DO NOTHING""",
                (user_id, skill_id, skill_name, level)
            )
        
        conn.commit()
        print("✅ Sample skills assigned")
        
        cursor.close()
        conn.close()
        print("✅ Database seeding completed")
        
    except Exception as e:
        print(f"❌ Error seeding data: {e}")
        raise

if __name__ == '__main__':
    seed_data()
