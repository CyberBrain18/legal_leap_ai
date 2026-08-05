import psycopg2

def get_db_connection():
    # You can update these credentials whenever you are ready
    conn = psycopg2.connect(
        dbname="legal_leap",
        user="user",
        password="password123", 
        host="localhost",
        port="5432"
    )
    return conn
