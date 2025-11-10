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
    JWT_COOKIE_CSRF_PROTECT = True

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