from flask import g
import psycopg2
from psycopg2 import pool
from psycopg2.extras import RealDictCursor
from flask_bcrypt import Bcrypt
import click
from flask import current_app

bcrypt = Bcrypt()
db_pool = None

def init_db_pool(app):
    global db_pool

    db_pool = psycopg2.pool.SimpleConnectionPool(
        1,20,
        host=app.config['DB_HOST'],
        database=app.config['DB_NAME'],
        user=app.config['DB_USER'],
        password=app.config['DB_PASSWORD'],
        port=app.config['DB_PORT']
        )

def get_db():
    
    if 'db' not in g:
        g.db = db_pool.getconn()  
    print("db connected")
    return g.db

def close_db(error=None):
    db = g.pop('db',None)
    if db is not None:
        db_pool.putconn(db)
# helper function for query
def execute_query(query, params=None, fetch=True, fetch_one=False):
    conn=get_db()
    cursor = conn.cursor(cursor_factory=RealDictCursor)
    print(f"Connected to database: {conn.info.dbname}")
    print(f"Query: {query}")
    print(f"Params: {params}")
    try:
        cursor.execute(query, params)
        
        # Check if this is a modifying query (INSERT, UPDATE, DELETE)
        query_upper = query.strip().upper()
        is_modifying = query_upper.startswith(('INSERT', 'UPDATE', 'DELETE'))
        print(f"Is modifying query: {is_modifying}, fetch: {fetch}")
        
        if fetch:
            result = cursor.fetchone() if fetch_one else cursor.fetchall()
            # Commit if it's a modifying query even when fetching RETURNING data
            if is_modifying:
                print(f" COMMITTING modifying query with fetch=True")
                conn.commit()
                print(f" COMMIT SUCCESSFUL")
            return result
        else:
            print(f" COMMITTING query with fetch=False")
            conn.commit()
            print(f" COMMIT SUCCESSFUL")
            return cursor.rowcount
    except Exception as e:
        print(f"ERROR - ROLLING BACK: {e}")
        conn.rollback()
        raise e
    finally:
        cursor.close()

def init_schema():
    """Initialize database schema from SQL file."""
    conn = get_db()
    cursor = conn.cursor()
    
    try:
        with current_app.open_resource('database.sql') as f:
            cursor.execute(f.read().decode('utf8'))
        conn.commit()
        click.echo('Database schema initialized successfully.')
    except Exception as e:
        conn.rollback()
        click.echo(f'Error initializing schema: {e}')
        raise e
    finally:
        cursor.close()

@click.command('init-db')
def init_db_command():
    """Clear existing data and create new tables."""
    init_schema()

def init_db(app):

    init_db_pool(app)
    bcrypt.init_app(app)
    app.teardown_appcontext(close_db)
    app.cli.add_command(init_db_command)
