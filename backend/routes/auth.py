from flask import Blueprint, request, jsonify
from services.auth_service import (
    signup_user, login_user, validate_otp, complete_reporter_verification
)
from config import UPLOAD_FOLDER, ALLOWED_EXTENSIONS
import os
from werkzeug.utils import secure_filename

auth_bp = Blueprint('auth', __name__)


def allowed_file(filename):
    return '.' in filename and \
           filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS


def save_upload(file, prefix='doc'):
    if file and allowed_file(file.filename):
        filename = secure_filename(f"{prefix}_{file.filename}")
        path = os.path.join(UPLOAD_FOLDER, filename)
        file.save(path)
        return filename
    return None


# ── POST /signup ────────────────────────────────────────────────────────────
@auth_bp.route('/signup', methods=['POST'])
def signup():
    data = request.get_json(silent=True) or {}
    name = data.get('name', '').strip()
    phone = data.get('phone', '').strip()
    email = data.get('email', '').strip()
    role = data.get('role', 'viewer')

    if not name or not phone:
        return jsonify({'error': 'name and phone are required'}), 400

    result, status = signup_user(name, phone, email, role)
    return jsonify(result), status


# ── POST /login ──────────────────────────────────────────────────────────────
@auth_bp.route('/login', methods=['POST'])
def login():
    data = request.get_json(silent=True) or {}
    phone = data.get('phone', '').strip()

    if not phone:
        return jsonify({'error': 'phone is required'}), 400

    result, status = login_user(phone)
    return jsonify(result), status


# ── POST /verify-otp ─────────────────────────────────────────────────────────
@auth_bp.route('/verify-otp', methods=['POST'])
def verify_otp_route():
    data = request.get_json(silent=True) or {}
    phone = data.get('phone', '').strip()
    otp = data.get('otp', '').strip()

    if not phone or not otp:
        return jsonify({'error': 'phone and otp are required'}), 400

    result, status = validate_otp(phone, otp)
    return jsonify(result), status


# ── POST /reporter-verify ─────────────────────────────────────────────────────
@auth_bp.route('/reporter-verify', methods=['POST'])
def reporter_verify():
    user_id = request.form.get('user_id')
    aadhaar = request.form.get('aadhaar', '').strip()
    pan = request.form.get('pan', '').strip()

    if not user_id or not aadhaar or not pan:
        return jsonify({'error': 'user_id, aadhaar, and pan are required'}), 400

    aadhaar_file = request.files.get('aadhaar_image')
    pan_file = request.files.get('pan_image')

    aadhaar_image = save_upload(aadhaar_file, 'aadhaar')
    pan_image = save_upload(pan_file, 'pan')

    result, status = complete_reporter_verification(
        int(user_id), aadhaar, pan, aadhaar_image, pan_image
    )
    return jsonify(result), status
