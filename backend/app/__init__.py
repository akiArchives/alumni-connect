import os
from flask import Flask
from flask_mail import Mail

mail = Mail()

def create_app(config_name='development'):
    app = Flask(__name__, instance_relative_config=True)
    
    # Load config based on environment
    if config_name == 'development':
        app.config.from_object('app.config.DevelopmentConfig')
    elif config_name == 'production':
        app.config.from_object('app.config.ProductionConfig')
    else:
        # Fallback to basic config
        app.config.from_mapping(
            SECRET_KEY='dev',
            DATABASE=os.path.join(app.instance_path, 'db.sql')
        )

    # Load instance config if it exists (optional override)
    app.config.from_pyfile('config.py', silent=True)
    
    jwt_secure_env = os.getenv("JWT_COOKIE_SECURE")
    if jwt_secure_env is not None:
        app.config["JWT_COOKIE_SECURE"] = jwt_secure_env.lower() in ("1", "true", "yes")

    # Ensure instance folder exists
    try:
        os.makedirs(app.instance_path)
    except OSError:
        pass
    
    # Ensure upload folder exists
    try:
        upload_folder = app.config.get('UPLOAD_FOLDER')
        if upload_folder:
            os.makedirs(upload_folder, exist_ok=True)
            print(f"Upload folder created/verified at: {upload_folder}")
    except OSError as e:
        print(f"Warning: Could not create upload folder: {e}")
    
    # add CORS in case changing the approach of connecting frontend and backend
    if config_name == 'production':
        from flask_cors import CORS
        CORS(app, origins=app.config.get('CORS_ORIGINS', []))
    
    # initialize databsae
    from app.database import init_db, bcrypt  
    init_db(app)

    # initialize jwt
    from flask_jwt_extended import JWTManager
    jwt = JWTManager(app)

    # Register JWT handlers
    from app.controller.auth import setup_jwt_handlers
    setup_jwt_handlers(jwt)
    
    # Mailtrap initialization
    mail.init_app(app)

    # Register blueprints
    from app.controller.fundraiser import fundraisers_bp
    from app.controller.auth import auth_bp
    from app.controller.updates import updates_bp
    from app.controller.admin import admin_bp
    from app.controller.donations import donations_bp
    app.register_blueprint(fundraisers_bp, url_prefix='/api')
    app.register_blueprint(auth_bp,url_prefix='/api')
    app.register_blueprint(updates_bp, url_prefix='/api')
    app.register_blueprint(admin_bp, url_prefix='/api')
    app.register_blueprint(donations_bp, url_prefix='/api')
    
    @app.route('/hello')
    def hello():
        return 'Hello, Fundraisers'
    
    return app