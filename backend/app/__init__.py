import os
from flask import Flask, send_from_directory
from flask_mail import Mail

mail = Mail()

def create_app(config_name='development'):
    # Set static folder to built React app
    # Get the backend directory, then go up one level and into frontend/dist
    backend_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    static_folder = os.path.join(backend_dir, '..', 'frontend', 'dist')
    static_folder = os.path.abspath(static_folder)
    
    print(f"[Static Folder] Serving React from: {static_folder}")
    
    app = Flask(__name__, 
                instance_relative_config=True,
                static_folder=static_folder,
                static_url_path='')
    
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
    
    # add CORS for development (when frontend runs on different port)
    if config_name == 'development':
        from flask_cors import CORS
        CORS(app, origins=['http://localhost:5173', 'http://127.0.0.1:5173'], 
             supports_credentials=True)
    elif config_name == 'production':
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
    
    # Serve React App - catch-all route for React Router
    # This must be the last route registered
    @app.route('/', defaults={'path': ''})
    @app.route('/<path:path>')
    def serve_react_app(path):
        print(f"[Route] Requested path: '{path}'")
        
        # Don't serve React app for API routes or hello endpoint
        if path.startswith('api/') or path == 'hello':
            print(f"[Route] Skipping React for API/hello path: {path}")
            from flask import abort
            abort(404)
        
        # Check if it's a static file (assets, etc.)
        full_path = os.path.join(app.static_folder, path) if path else ''
        if path and os.path.isfile(full_path):
            print(f"[Route] Serving static file: {path}")
            return send_from_directory(app.static_folder, path)
        
        # Otherwise serve index.html for React Router to handle
        index_path = os.path.join(app.static_folder, 'index.html')
        print(f"[Route] Serving index.html from: {index_path}")
        print(f"[Route] index.html exists: {os.path.isfile(index_path)}")
        
        if not os.path.isfile(index_path):
            return f"Error: index.html not found at {index_path}", 404
        
        return send_from_directory(app.static_folder, 'index.html')
    
    # Also catch 404 errors and serve React app
    @app.errorhandler(404)
    def not_found(e):
        from flask import request
        print(f"[404 Handler] Caught 404 for: {request.path}")
        
        # Don't serve React for API routes
        if request.path.startswith('/api/'):
            return {'error': 'Not found'}, 404
        
        # Serve index.html for all other 404s (React Router will handle)
        index_path = os.path.join(app.static_folder, 'index.html')
        if os.path.isfile(index_path):
            return send_from_directory(app.static_folder, 'index.html')
        
        return {'error': 'Not found'}, 404
    
    return app