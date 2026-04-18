"""
Simulated OTP service.
In production this would integrate with Twilio / MSG91.
For demo: OTP is returned in the API response so the user can see it.
"""
import random
import time

# In-memory OTP store: { phone: { otp, expires_at } }
_otp_store = {}

OTP_TTL_SECONDS = 300  # 5 minutes


def generate_otp(phone: str) -> str:
    otp = str(random.randint(100000, 999999))
    _otp_store[phone] = {
        'otp': otp,
        'expires_at': time.time() + OTP_TTL_SECONDS
    }
    return otp


def verify_otp(phone: str, otp: str) -> bool:
    record = _otp_store.get(phone)
    if not record:
        return False
    if time.time() > record['expires_at']:
        del _otp_store[phone]
        return False
    if record['otp'] == otp:
        del _otp_store[phone]
        return True
    return False
