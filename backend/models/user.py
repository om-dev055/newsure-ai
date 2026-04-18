from database import get_db


def create_user(name, phone, email=None, role='viewer'):
    conn = get_db()
    try:
        conn.execute(
            'INSERT INTO users (name, phone, email, role) VALUES (?, ?, ?, ?)',
            (name, phone, email, role)
        )
        conn.commit()
        user_id = conn.execute(
            'SELECT id FROM users WHERE phone = ?', (phone,)
        ).fetchone()['id']
        return user_id
    finally:
        conn.close()


def get_user_by_phone(phone):
    conn = get_db()
    try:
        return conn.execute(
            'SELECT * FROM users WHERE phone = ?', (phone,)
        ).fetchone()
    finally:
        conn.close()


def get_user_by_id(user_id):
    conn = get_db()
    try:
        return conn.execute(
            'SELECT * FROM users WHERE id = ?', (user_id,)
        ).fetchone()
    finally:
        conn.close()


def update_reporter_verification(user_id, aadhaar, pan, aadhaar_image, pan_image):
    conn = get_db()
    try:
        conn.execute(
            '''UPDATE users
               SET aadhaar = ?, pan = ?, aadhaar_image = ?, pan_image = ?,
                   role = 'reporter', verified = 1
               WHERE id = ?''',
            (aadhaar, pan, aadhaar_image, pan_image, user_id)
        )
        conn.commit()
    finally:
        conn.close()
