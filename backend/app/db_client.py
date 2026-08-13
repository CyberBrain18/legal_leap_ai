import os
from dotenv import load_dotenv
import psycopg2
import os
from dotenv import load_dotenv

load_dotenv()

# Load environment variables from .env at repo root
load_dotenv()

def get_db_connection():
    conn = psycopg2.connect(
<<<<<<< HEAD
        dbname=os.getenv("DB_NAME", "legal_leap"),
        user=os.getenv("DB_USER", "user"),
        password=os.getenv("DB_PASSWORD", "password123"), 
        host=os.getenv("DB_HOST", "localhost"),
        port=os.getenv("DB_PORT", "5432")
=======
        dbname=os.getenv("DB_NAME"),
        user=os.getenv("DB_USER"),
        password=os.getenv("DB_PASSWORD"),
        host=os.getenv("DB_HOST"),
        port=os.getenv("DB_PORT"),
        sslmode="require"
>>>>>>> c3546a1 (Finalize OCR document processing integration)
    )
    return conn
