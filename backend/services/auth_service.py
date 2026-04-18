from models.user import (
    create_user, get_user_by_phone, update_reporter_verification
)
from services.otp_service import generate_otp, verify_otp


def signup_user(name, phone, email=None, role='viewer'):
    existing = get_user_by_phone(phone)
    if existing:
        return {'error': 'Phone already registered'}, 409

    user_id = create_user(name, phone, email, role)
    otp = generate_otp(phone)
    return {
        'message': 'User created. OTP sent.',
        'user_id': user_id,
        'otp': otp,   # Exposed for demo only
        'role': role
    }, 201


def login_user(phone):
    user = get_user_by_phone(phone)
    if not user:
        return {'error': 'User not found. Please sign up.'}, 404

    otp = generate_otp(phone)
    return {
        'message': 'OTP sent.',
        'user_id': user['id'],
        'otp': otp,   # Exposed for demo only
        'role': user['role'],
        'name': user['name'],
        'verified': bool(user['verified'])
    }, 200


def validate_otp(phone, otp):
    ok = verify_otp(phone, otp)
    if not ok:
        return {'error': 'Invalid or expired OTP'}, 400
    user = get_user_by_phone(phone)
    return {
        'message': 'OTP verified',
        'user_id': user['id'],
        'role': user['role'],
        'name': user['name'],
        'verified': bool(user['verified'])
    }, 200


def complete_reporter_verification(user_id, aadhaar, pan, aadhaar_image, pan_image):
    update_reporter_verification(user_id, aadhaar, pan, aadhaar_image, pan_image)
    return {'message': 'Reporter verified successfully', 'verified': True}, 200
