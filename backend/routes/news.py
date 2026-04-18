from flask import Blueprint, request, jsonify
from services.news_service import (
    submit_news, fetch_verified_news, fetch_trending,
    fetch_search, fetch_flagged, toggle_like, fetch_news_detail
)
from config import UPLOAD_FOLDER, ALLOWED_EXTENSIONS
import os
from werkzeug.utils import secure_filename

news_bp = Blueprint('news', __name__)


def allowed_file(filename):
    return '.' in filename and \
           filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS


def save_upload(file, prefix='news'):
    if file and allowed_file(file.filename):
        filename = secure_filename(f"{prefix}_{file.filename}")
        path = os.path.join(UPLOAD_FOLDER, filename)
        file.save(path)
        return filename
    return None


# ── POST /submit-news ────────────────────────────────────────────────────────
@news_bp.route('/submit-news', methods=['POST'])
def submit_news_route():
    title = request.form.get('title', '').strip()
    description = request.form.get('description', '').strip()
    location = request.form.get('location', '').strip()
    reporter_id = request.form.get('reporter_id')
    anonymous = request.form.get('anonymous', 'false').lower() == 'true'

    if not title or not description or not reporter_id:
        return jsonify({'error': 'title, description, reporter_id are required'}), 400

    image_file = request.files.get('image')
    extra_file = request.files.get('extra_file')

    image_filename = save_upload(image_file, 'news_img')
    extra_filename = save_upload(extra_file, 'news_extra')

    image_path = os.path.join(UPLOAD_FOLDER, image_filename) if image_filename else None

    result, status = submit_news(
        title, description, image_path, extra_filename,
        location, int(reporter_id), anonymous
    )

    # Store filename (not full path) in DB for serving
    if image_filename and result.get('news_id'):
        from database import get_db
        conn = get_db()
        conn.execute(
            'UPDATE news SET image = ? WHERE id = ?',
            (image_filename, result['news_id'])
        )
        conn.commit()
        conn.close()

    return jsonify(result), status


# ── GET /get-news ─────────────────────────────────────────────────────────────
@news_bp.route('/get-news', methods=['GET'])
def get_news():
    news = fetch_verified_news()
    return jsonify(news), 200


# ── GET /get-trending ─────────────────────────────────────────────────────────
@news_bp.route('/get-trending', methods=['GET'])
def get_trending():
    news = fetch_trending()
    return jsonify(news), 200


# ── GET /search-news ─────────────────────────────────────────────────────────
@news_bp.route('/search-news', methods=['GET'])
def search():
    keyword = request.args.get('keyword', '')
    location = request.args.get('location', '')
    news = fetch_search(keyword, location)
    return jsonify(news), 200


# ── GET /get-flagged ──────────────────────────────────────────────────────────
@news_bp.route('/get-flagged', methods=['GET'])
def get_flagged():
    news = fetch_flagged()
    return jsonify(news), 200


# ── POST /like-news ───────────────────────────────────────────────────────────
@news_bp.route('/like-news', methods=['POST'])
def like():
    data = request.get_json(silent=True) or {}
    news_id = data.get('news_id')
    user_id = data.get('user_id')
    if not news_id or not user_id:
        return jsonify({'error': 'news_id and user_id required'}), 400
    result = toggle_like(int(news_id), int(user_id))
    return jsonify(result), 200


# ── GET /news/<id> ────────────────────────────────────────────────────────────
@news_bp.route('/news/<int:news_id>', methods=['GET'])
def news_detail(news_id):
    news = fetch_news_detail(news_id)
    if not news:
        return jsonify({'error': 'News not found'}), 404
    return jsonify(news), 200
