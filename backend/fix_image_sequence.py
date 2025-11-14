"""
Fix fundraiser_images_id_seq to prevent duplicate key violations

This script resets the sequence to the next available ID based on existing records.
Run this if you encounter "duplicate key value violates unique constraint" errors.

Usage:
    python fix_image_sequence.py
"""

import psycopg2
from psycopg2.extras import RealDictCursor
import os
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

DB_CONFIG = {
    'host': os.getenv('DB_HOST', 'localhost'),
    'database': os.getenv('DB_NAME', 'alumni_connect'),
    'user': os.getenv('DB_USER', 'postgres'),
    'password': os.getenv('DB_PASSWORD', ''),
    'port': int(os.getenv('DB_PORT', 5432))
}

def fix_sequence():
    """Reset the fundraiser_images_id_seq to the correct value"""
    try:
        conn = psycopg2.connect(**DB_CONFIG)
        cursor = conn.cursor(cursor_factory=RealDictCursor)
        
        # Get the current max image_id number
        cursor.execute("""
            SELECT COALESCE(
                MAX(CAST(SUBSTRING(image_id FROM 6) AS INTEGER)), 
                0
            ) as max_id
            FROM fundraiser_images
        """)
        result = cursor.fetchone()
        max_id = result['max_id']
        
        print(f"Current max image_id number: {max_id}")
        
        # Get current sequence value
        cursor.execute("SELECT last_value FROM fundraiser_images_id_seq")
        current_seq = cursor.fetchone()['last_value']
        print(f"Current sequence value: {current_seq}")
        
        # Set sequence to max_id + 1
        new_value = max_id + 1
        cursor.execute(f"SELECT setval('fundraiser_images_id_seq', {new_value}, false)")
        
        conn.commit()
        
        # Verify the fix
        cursor.execute("SELECT last_value FROM fundraiser_images_id_seq")
        new_seq = cursor.fetchone()['last_value']
        print(f"New sequence value: {new_seq}")
        print(f"Next image will be: fimg_{str(new_value).zfill(4)}")
        
        cursor.close()
        conn.close()
        
        print("\n✅ Sequence fixed successfully!")
        
    except Exception as e:
        print(f"❌ Error fixing sequence: {e}")
        if conn:
            conn.rollback()

if __name__ == '__main__':
    print("Fixing fundraiser_images_id_seq...\n")
    fix_sequence()
