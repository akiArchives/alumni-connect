from flask import g
from psycopg2.pool import SimpleConnectionPool
import config
from flask_bcrypt import Bcrypt

bcrypt = Bcrypt()
db_pool = None

def init_db_pool():
    global db_pool
    if db_pool is None:
        db_pool = SimpleConnectionPool(
            1, 20,  # minconn, maxconn
            host=config.DB_HOST,
            database=config.DB_NAME,
            user=config.DB_USERNAME,
            password=config.DB_PASSWORD,
            port=config.DB_PORT
        )
        print("Database pool initialized.")
    
def get_db():
    if 'db' not in g:
        g.db = db_pool.getconn()
    return g.db

def close_db(e=None):
    db = g.pop('db', None)
    if db is not None:
        db_pool.putconn(db)
        print("Connection returned to pool")

def init_db(app):
    init_db_pool()
    app.teardown_appcontext(close_db)

