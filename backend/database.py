import sqlite3
import os
from config import DATABASE


def get_db():
    """Return a new SQLite connection with row factory."""
    conn = sqlite3.connect(DATABASE)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON")
    return conn


def init_db():
    """Create all tables and seed verified_sources if empty."""
    os.makedirs(os.path.dirname(DATABASE), exist_ok=True)
    conn = get_db()
    c = conn.cursor()

    # Users table
    c.execute('''
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            phone TEXT UNIQUE NOT NULL,
            email TEXT,
            role TEXT NOT NULL DEFAULT 'viewer',
            aadhaar TEXT,
            pan TEXT,
            aadhaar_image TEXT,
            pan_image TEXT,
            verified INTEGER NOT NULL DEFAULT 0,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    ''')

    # News table
    c.execute('''
        CREATE TABLE IF NOT EXISTS news (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT NOT NULL,
            description TEXT NOT NULL,
            image TEXT,
            extra_file TEXT,
            location TEXT,
            status TEXT NOT NULL DEFAULT 'Under Review',
            likes INTEGER NOT NULL DEFAULT 0,
            reporter_id INTEGER,
            anonymous INTEGER NOT NULL DEFAULT 0,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (reporter_id) REFERENCES users(id)
        )
    ''')

    # Verified sources / trusted keywords
    c.execute('''
        CREATE TABLE IF NOT EXISTS verified_sources (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            keyword TEXT UNIQUE NOT NULL
        )
    ''')

    # Liked news tracking (prevent duplicate likes)
    c.execute('''
        CREATE TABLE IF NOT EXISTS news_likes (
            user_id INTEGER NOT NULL,
            news_id INTEGER NOT NULL,
            PRIMARY KEY (user_id, news_id)
        )
    ''')

    # Seed trusted keywords
    trusted_keywords = [
        'government', 'ministry', 'official', 'police', 'court', 'election',
        'parliament', 'supreme court', 'high court', 'rbi', 'sebi', 'isro',
        'who', 'united nations', 'press trust', 'ani', 'pti', 'reuters',
        'associated press', 'bbc', 'ndtv', 'the hindu', 'times of india',
        'health', 'education', 'infrastructure', 'budget', 'economy',
        'science', 'technology', 'research', 'study', 'report', 'survey'
    ]
    for kw in trusted_keywords:
        c.execute(
            'INSERT OR IGNORE INTO verified_sources (keyword) VALUES (?)',
            (kw,)
        )

    conn.commit()
    conn.close()
    print("Database initialised successfully.")
