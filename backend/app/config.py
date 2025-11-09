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

    print(f"[Config] Loaded DB_NAME: {DB_NAME}")
    print(f"[Config] Loaded DB_HOST: {DB_HOST}")
    print(f"[Config] Loaded DB_USER: {DB_USER}")
class DevelopmentConfig(Config):
    """Development configuration"""
    DEBUG = True
    # No CORS_ORIGINS needed - using Vite proxy

class ProductionConfig(Config):
    """Production configuration"""
    DEBUG = False
    CORS_ORIGINS = [
        'http://localhost:5174/'
    ]
    SECRET_KEY = os.getenv('SECRET_KEY')