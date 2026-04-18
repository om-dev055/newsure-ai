from database import get_db


def get_all_keywords():
    conn = get_db()
    try:
        rows = conn.execute('SELECT keyword FROM verified_sources').fetchall()
        return [r['keyword'] for r in rows]
    finally:
        conn.close()


def add_keyword(keyword):
    conn = get_db()
    try:
        conn.execute(
            'INSERT OR IGNORE INTO verified_sources (keyword) VALUES (?)',
            (keyword.lower(),)
        )
        conn.commit()
    finally:
        conn.close()
