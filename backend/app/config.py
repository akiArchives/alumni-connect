from dotenv import load_dotenv
import os
from pathlib import Path

env_path = Path(__file__).resolve().parent.parent / '.env'
load_dotenv(dotenv_path=env_path, override=True)
class Config:
    """Base configuration"""
    SECRET_KEY = os.getenv('SECRET_KEY') or 'dev-secret-key'
    DEBUG = False
    TESTING = False

    #database config
    DB_HOST = os.getenv("DB_HOST", 'localhost')
    DB_NAME = os.getenv("DB_NAME",'alumni_connect')
    DB_USER = os.getenv("DB_USER", 'postgres')
    DB_PASSWORD = os.getenv('DB_PASSWORD', '')
    DB_PORT = int(os.getenv('DB_PORT', '5432'))
    DATABASE_URI = f"postgresql://{DB_USER}:{DB_PASSWORD}@{DB_HOST}:{DB_PORT}/{DB_NAME}"

    print(f"[Config] Loaded DB_NAME: {DB_NAME}") #DEBUG
    print(f"[Config] Loaded DB_HOST: {DB_HOST}") #DEBUG
    print(f"[Config] Loaded DB_USER: {DB_USER}") #DEBUG

    # JWT Configuration
    JWT_SECRET_KEY = os.getenv('JWT_SECRET_KEY', 'jwt-secret-key')
    JWT_TOKEN_LOCATION = ["cookies"]
    JWT_COOKIE_SAMESITE = "Lax"
    JWT_COOKIE_HTTPONLY = True
    JWT_COOKIE_CSRF_PROTECT = True  # CSRF protection enabled

    # File Upload Configuration
    MAX_CONTENT_LENGTH = 100 * 1024 * 1024  # 100MB max request size
    UPLOAD_FOLDER = os.path.join(os.path.dirname(os.path.dirname(__file__)), 'uploads')
    ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg', 'gif', 'webp'}
    
    #MailTrap Sandbox Configuration
    MAIL_SERVER= os.getenv("MAIL_SERVER")
    MAIL_PORT= os.getenv("MAIL_PORT", "2525")
    MAIL_USERNAME= os.getenv("MAIL_USERNAME")
    MAIL_PASSWORD= os.getenv("MAIL_PASSWORD")
    MAIL_USE_TLS=True
    MAIL_USE_SSL= False
    
    # Cloudinary Configuration (optional)
    CLOUDINARY_CLOUD_NAME = os.getenv('CLOUDINARY_CLOUD_NAME')
    CLOUDINARY_API_KEY = os.getenv('CLOUDINARY_API_KEY')
    CLOUDINARY_API_SECRET = os.getenv('CLOUDINARY_API_SECRET')
    USE_CLOUDINARY = os.getenv('USE_CLOUDINARY', 'False').lower() in ('true', '1', 'yes')
    
    # PayMaya Configuration
    PAYMAYA_PUBLIC_KEY = os.getenv('PAYMAYA_PUBLIC_KEY')
    PAYMAYA_SECRET_KEY = os.getenv('PAYMAYA_SECRET_KEY')
    PAYMAYA_SANDBOX = os.getenv('PAYMAYA_SANDBOX', 'true').lower() in ('true', '1', 'yes')
    PAYMAYA_API_URL = os.getenv('PAYMAYA_API_URL', 'https://pg-sandbox.paymaya.com')
    FRONTEND_URL = os.getenv('FRONTEND_URL', 'http://localhost:5173')

class DevelopmentConfig(Config):
    """Development configuration"""
    DEBUG = True
    JWT_COOKIE_SECURE = False  # HTTP allowed in development
    # No CORS_ORIGINS needed - using Vite proxy

class ProductionConfig(Config):
    """Production configuration"""
    DEBUG = False
    JWT_COOKIE_SECURE = True  # HTTPS only in production
    CORS_ORIGINS = [
        'http://localhost:5174/'
    ]
    SECRET_KEY = os.getenv('SECRET_KEY')