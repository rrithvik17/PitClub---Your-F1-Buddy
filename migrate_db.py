
import sqlite3
import os

db_path = "f1_analytics.db"
if os.path.exists(db_path):
    conn = sqlite3.connect(db_path)
    cursor = conn.cursor()
    try:
        cursor.execute("ALTER TABLE users ADD COLUMN points INTEGER DEFAULT 300")
        print("Added points column to users table")
    except sqlite3.OperationalError as e:
        print("Column might already exist or error:", e)
    
    try:
        # Ensure races table exists and has ID 1
        cursor.execute("CREATE TABLE IF NOT EXISTS races (id INTEGER PRIMARY KEY, name TEXT, location TEXT, track_type TEXT, date DATETIME, status TEXT)")
        cursor.execute("INSERT OR IGNORE INTO races (id, name, location, track_type, status) VALUES (1, 'Bahrain Grand Prix', 'Sakhir', 'High Speed', 'upcoming')")
        print("Ensured race ID 1 exists")
    except Exception as e:
        print("Error ensuring race:", e)
        
    conn.commit()
    conn.close()
else:
    print("DB not found at", db_path)
