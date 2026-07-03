import sqlite3
from pathlib import Path

DB_PATH = Path(__file__).parent / 'data.db'

def get_db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    conn = get_db()
    cur = conn.cursor()
    cur.execute('''
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT,
            email TEXT UNIQUE,
            password TEXT,
            phone TEXT,
            role TEXT
        )
    ''')
    # migrate if columns missing (add phone and role)
    cur.execute("PRAGMA table_info('users')")
    cols = [r[1] for r in cur.fetchall()]
    if 'phone' not in cols:
        try:
            cur.execute("ALTER TABLE users ADD COLUMN phone TEXT")
        except Exception:
            pass
    if 'role' not in cols:
        try:
            cur.execute("ALTER TABLE users ADD COLUMN role TEXT")
        except Exception:
            pass
    conn.commit()
    conn.close()

if __name__ == '__main__':
    init_db()
