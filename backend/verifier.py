"""
verifier.py — AI Verification Engine
-------------------------------------
1. NLP text analysis  : Detects suspicious/sensationalist tone using NLTK
2. OpenCV image check : Validates image integrity (blur, size, corruption)
3. DB keyword match   : Cross-checks against verified_sources table
Final verdict → "Verified" | "Under Review"
"""

import re
import os
import cv2
import numpy as np
import google.generativeai as genai
genai.configure(api_key="AQ.Ab8RN6JGakVzAzE0ooRUwkGE8qfxvQG3iJo0HBQbEzvqPJG2yA")
from database import get_db

# ---------------------------------------------------------------------------
# NLTK setup (download once)
# ---------------------------------------------------------------------------
import nltk

# Download required NLTK data (punkt_tab for NLTK >= 3.9, punkt for older)
for _pkg in ('punkt_tab', 'punkt', 'stopwords'):
    try:
        if _pkg == 'stopwords':
            nltk.data.find('corpora/stopwords')
        else:
            nltk.data.find(f'tokenizers/{_pkg}')
    except LookupError:
        nltk.download(_pkg, quiet=True)

try:
    from nltk.tokenize import word_tokenize
    from nltk.corpus import stopwords as _sw
    STOP_WORDS = set(_sw.words('english'))
    _NLTK_OK = True
except Exception:
    _NLTK_OK = False
    STOP_WORDS = set()
    def word_tokenize(text):   # simple fallback
        return text.split()

# ---------------------------------------------------------------------------
# Suspicious / sensationalist word list
# ---------------------------------------------------------------------------
SUSPICIOUS_WORDS = {
    'shocking', 'unbelievable', 'breaking', 'exposed', 'secret',
    'banned', 'hoax', 'conspiracy', 'fake', 'fraud', 'scam',
    'miracle', 'incredible', 'explosive', 'leaked', 'classified',
    'urgent', 'alert', 'warning', 'danger', 'alarming', 'must see',
    'you won\'t believe', 'share now', 'going viral', 'mainstream media hiding'
}

# ---------------------------------------------------------------------------
# NLP Analysis
# ---------------------------------------------------------------------------

def analyse_text(title: str, description: str) -> dict:
    """Return NLP score and a list of flagged suspicious words."""
    full_text = f"{title} {description}".lower()
    tokens = word_tokenize(full_text)
    tokens = [t for t in tokens if t.isalpha() and t not in STOP_WORDS]

    flagged = [w for w in tokens if w in SUSPICIOUS_WORDS]
    total_tokens = max(len(tokens), 1)
    suspicion_ratio = len(flagged) / total_tokens

    return {
        'flagged_words': list(set(flagged)),
        'suspicion_ratio': round(suspicion_ratio, 4),
        'suspicious': suspicion_ratio > 0.08  # >8 % suspicious words → flag
    }


# ---------------------------------------------------------------------------
# Database Keyword Matching
# ---------------------------------------------------------------------------

def match_verified_sources(title: str, description: str) -> dict:
    """Check if text contains trusted keywords from verified_sources table."""
    full_text = f"{title} {description}".lower()
    conn = get_db()
    rows = conn.execute('SELECT keyword FROM verified_sources').fetchall()
    conn.close()

    keywords = [row['keyword'] for row in rows]
    matched = [kw for kw in keywords if kw in full_text]

    return {
        'matched_keywords': matched,
        'trusted': len(matched) > 0
    }


# ---------------------------------------------------------------------------
# OpenCV Image Validation
# ---------------------------------------------------------------------------

def validate_image(image_path: str) -> dict:
    """
    Basic OpenCV checks:
    - File exists and is readable
    - Not too small (minimum 50×50 px)
    - Not too blurry (Laplacian variance > threshold)
    """
    if not image_path or not os.path.exists(image_path):
        return {'valid': True, 'reason': 'no_image'}

    ext = os.path.splitext(image_path)[1].lower()
    if ext in ('.mp4', '.webm', '.pdf'):
        return {'valid': True, 'reason': 'non_image_file'}

    try:
        img = cv2.imread(image_path)
        if img is None:
            return {'valid': False, 'reason': 'unreadable_file'}

        h, w = img.shape[:2]
        if h < 50 or w < 50:
            return {'valid': False, 'reason': 'image_too_small'}

        # Blur detection via Laplacian
        gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
        laplacian_var = cv2.Laplacian(gray, cv2.CV_64F).var()
        if laplacian_var < 20:
            return {'valid': False, 'reason': 'image_too_blurry', 'score': laplacian_var}

        return {'valid': True, 'reason': 'ok', 'score': laplacian_var}

    except Exception as e:
        return {'valid': False, 'reason': f'error: {str(e)}'}


# ---------------------------------------------------------------------------
# Master Verifier
# ---------------------------------------------------------------------------

def verify_news(title: str, description: str, image_path: str = None) -> dict:
    """
    Run all checks and return final status + detailed report.
    """
    nlp_result = analyse_text(title, description)
    db_result  = match_verified_sources(title, description)
    img_result = validate_image(image_path) if image_path else {'valid': True, 'reason': 'no_image'}
    gemini_score = gemini_check(description)  

    # Decision logic
    # → Verified if: not suspicious text AND trusted keyword matched AND image valid
    # → Under Review otherwise
    score = 0

    # NLP clean
    if not nlp_result['suspicious']:
        score += 1

    # DB trust
    if db_result['trusted']:
        score += 1

    # Image valid
    if img_result['valid']:
        score += 1

    # Gemini confidence
    if gemini_score > 70:
        score += 1

    # Final decision
    is_verified = score >= 2

    status = 'Verified' if is_verified else 'Under Review'

    return {
        'status': status,
        'nlp': nlp_result,
        'db_match': db_result,
        'image': img_result,
        'gemini_score': gemini_score
    }

def gemini_check(text):
    try:
        model = genai.GenerativeModel("gemini-pro")

        prompt = f"""
        Analyze this news and give a confidence score (0-100)
        based on whether it sounds real or suspicious.

        News:
        {text}

        Respond ONLY like:
        Confidence: <number>
        """

        response = model.generate_content(prompt)

        result = response.text

        import re
        match = re.search(r'\d+', result)

        if match:
            return int(match.group())
        else:
            return 50

    except Exception as e:
        print("Gemini error:", e)
        return 50