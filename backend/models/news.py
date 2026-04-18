from database import get_db


def create_news(title, description, image, extra_file, location,
                status, reporter_id, anonymous):
    conn = get_db()
    try:
        conn.execute(
            '''INSERT INTO news
               (title, description, image, extra_file, location,
                status, reporter_id, anonymous)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?)''',
            (title, description, image, extra_file, location,
             status, reporter_id, int(anonymous))
        )
        conn.commit()
        row = conn.execute('SELECT last_insert_rowid() as id').fetchone()
        return row['id']
    finally:
        conn.close()


def get_all_verified_news():
    conn = get_db()
    try:
        rows = conn.execute(
            "SELECT * FROM news WHERE status = 'Verified' ORDER BY created_at DESC"
        ).fetchall()
        return [dict(r) for r in rows]
    finally:
        conn.close()


def get_trending_news(limit=6):
    conn = get_db()
    try:
        rows = conn.execute(
            "SELECT * FROM news WHERE status = 'Verified' ORDER BY likes DESC LIMIT ?",
            (limit,)
        ).fetchall()
        return [dict(r) for r in rows]
    finally:
        conn.close()


def search_news(keyword='', location=''):
    conn = get_db()
    try:
        query = "SELECT * FROM news WHERE status = 'Verified'"
        params = []
        if keyword:
            query += ' AND (title LIKE ? OR description LIKE ?)'
            params += [f'%{keyword}%', f'%{keyword}%']
        if location:
            query += ' AND location LIKE ?'
            params.append(f'%{location}%')
        query += ' ORDER BY created_at DESC'
        rows = conn.execute(query, params).fetchall()
        return [dict(r) for r in rows]
    finally:
        conn.close()


def get_flagged_news():
    conn = get_db()
    try:
        rows = conn.execute(
            "SELECT * FROM news WHERE status = 'Under Review' ORDER BY created_at DESC"
        ).fetchall()
        return [dict(r) for r in rows]
    finally:
        conn.close()


def like_news(news_id, user_id):
    conn = get_db()
    try:
        existing = conn.execute(
            'SELECT 1 FROM news_likes WHERE user_id = ? AND news_id = ?',
            (user_id, news_id)
        ).fetchone()
        if existing:
            return {'liked': False, 'message': 'Already liked'}
        conn.execute(
            'INSERT INTO news_likes (user_id, news_id) VALUES (?, ?)',
            (user_id, news_id)
        )
        conn.execute(
            'UPDATE news SET likes = likes + 1 WHERE id = ?',
            (news_id,)
        )
        conn.commit()
        new_likes = conn.execute(
            'SELECT likes FROM news WHERE id = ?', (news_id,)
        ).fetchone()['likes']
        return {'liked': True, 'likes': new_likes}
    finally:
        conn.close()


def get_news_by_id(news_id):
    conn = get_db()
    try:
        row = conn.execute('SELECT * FROM news WHERE id = ?', (news_id,)).fetchone()
        return dict(row) if row else None
    finally:
        conn.close()
