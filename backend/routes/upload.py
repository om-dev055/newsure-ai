from flask import Blueprint, send_from_directory
from config import UPLOAD_FOLDER

upload_bp = Blueprint('upload', __name__)


@upload_bp.route('/uploads/<path:filename>')
def serve_upload(filename):
    return send_from_directory(UPLOAD_FOLDER, filename)
