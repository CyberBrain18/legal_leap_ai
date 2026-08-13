import psycopg2
import os
from dotenv import load_dotenv

load_dotenv()

def get_db_connection():
    # You can update these credentials whenever you are ready
    conn = psycopg2.connect(
        dbname=os.getenv("DB_NAME", "legal_leap"),
        user=os.getenv("DB_USER", "user"),
        password=os.getenv("DB_PASSWORD", "password123"), 
        host=os.getenv("DB_HOST", "localhost"),
        port=os.getenv("DB_PORT", "5432")
    )
    return conn
