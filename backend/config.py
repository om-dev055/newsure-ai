import os

BASE_DIR = os.path.abspath(os.path.dirname(__file__))

DATABASE = os.path.join(BASE_DIR, 'newssure.db')
UPLOAD_FOLDER = os.path.join(BASE_DIR, 'uploads')
SECRET_KEY = 'newssure-secret-key-2024'
ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg', 'gif', 'mp4', 'webm', 'pdf'}
MAX_CONTENT_LENGTH = 16 * 1024 * 1024  # 16 MB
