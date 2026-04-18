import os
import sys

# Ensure project root is in path so imports work without packages
sys.path.insert(0, os.path.abspath(os.path.dirname(__file__)))

from flask import Flask
from flask_cors import CORS

from config import UPLOAD_FOLDER, SECRET_KEY, MAX_CONTENT_LENGTH
from database import init_db

from routes.auth import auth_bp
from routes.news import news_bp
from routes.upload import upload_bp


def create_app():
    app = Flask(__name__)
    app.secret_key = SECRET_KEY
    app.config['MAX_CONTENT_LENGTH'] = MAX_CONTENT_LENGTH

    # Allow React dev server
    CORS(app, origins=['http://localhost:5173', 'http://localhost:3000'],
         supports_credentials=True)

    # Ensure uploads folder exists
    os.makedirs(UPLOAD_FOLDER, exist_ok=True)

    # Init DB (creates tables on first run)
    init_db()

    # Register blueprints
    app.register_blueprint(auth_bp)
    app.register_blueprint(news_bp)
    app.register_blueprint(upload_bp)

    @app.route('/health')
    def health():
        return {'status': 'ok', 'app': 'NewsSure API'}

    return app


if __name__ == '__main__':
    app = create_app()
    print("NewsSure API running at http://localhost:5000")
    app.run(debug=True, host='0.0.0.0', port=5000)
