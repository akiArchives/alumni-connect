import os
from flask import Flask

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
    
    # Ensure instance folder exists
    try:
        os.makedirs(app.instance_path)
    except OSError:
        pass
    
    # NO CORS needed for development with proxy!
    # Only add CORS for production if deploying separately
    if config_name == 'production':
        from flask_cors import CORS
        CORS(app, origins=app.config.get('CORS_ORIGINS', []))
    
    # initialize databsae
    from app.database import init_db
    init_db(app)
    # Register blueprints
    from app.controller.fundraiser import fundraisers_bp
    app.register_blueprint(api_bp, url_prefix='/api')
    
    @app.route('/hello')
    def hello():
        return 'Hello, Fundraisers'
    
    return app