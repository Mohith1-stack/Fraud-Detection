import psycopg2
from psycopg2.extensions import ISOLATION_LEVEL_AUTOCOMMIT
import os
from dotenv import load_dotenv

load_dotenv()

# We try to connect to the default 'postgres' database first to create 'fraud_db'
# We extract credentials from DATABASE_URL
import urllib.parse

db_url = os.getenv("DATABASE_URL", "postgresql://postgres:postgres@localhost:5432/fraud_db")
parts = db_url.replace("postgresql://", "").split("@")
creds = parts[0].split(":")
user = creds[0]
password = urllib.parse.unquote(creds[1]) if len(creds) > 1 else ""
host_port = parts[1].split("/")[0]
host = host_port.split(":")[0]
port = host_port.split(":")[1] if ":" in host_port else "5432"
dbname = parts[1].split("/")[1]

print(f"Attempting to connect to PostgreSQL as user '{user}' on {host}:{port}...")

try:
    # Connect to default postgres DB
    conn = psycopg2.connect(
        dbname="postgres",
        user=user,
        password=password,
        host=host,
        port=port
    )
    conn.set_isolation_level(ISOLATION_LEVEL_AUTOCOMMIT)
    cursor = conn.cursor()
    
    # Check if database exists
    cursor.execute(f"SELECT 1 FROM pg_catalog.pg_database WHERE datname = '{dbname}'")
    exists = cursor.fetchone()
    
    if not exists:
        print(f"Creating database '{dbname}'...")
        cursor.execute(f"CREATE DATABASE {dbname}")
        print("Database created successfully!")
    else:
        print(f"Database '{dbname}' already exists.")
        
    cursor.close()
    conn.close()
except psycopg2.OperationalError as e:
    print(f"\n[ERROR] Connection failed: {e}")
    print("Please check if PostgreSQL is running and your credentials in backend/.env are correct.")
except Exception as e:
    print(f"\n[ERROR] An unexpected error occurred: {e}")
