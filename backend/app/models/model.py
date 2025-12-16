from datetime import datetime
from psycopg2.extras import RealDictCursor
from app.database import get_db, bcrypt

def create_tables(filename):
    try:
        with open(filename, 'r') as f:
            sql = f.read()
            
        conn = get_db()
        cur = conn.cursor(cursor_factory=RealDictCursor)
        
        statements = sql.split(';')
        for statement in statements:
            if statement.strip():
                cur.execute(statement)
                
        conn.commit()
        cur.close()
    
        print("SQL execution was successful!")
    except Exception as e:
        print(f"An error occurred: {e}")
        
class User():
    def __init__(self, userID=None,email=None, 
                 password=None, first_name=None, 
                 last_name=None, id_num=None,
                 year_grad=None, program_code=None,
                 verified=False,
                 admin=False, date_created=datetime.now()
                 ):
        self.userID = userID
        self.password = password
        self.email = email
        self.first_name = first_name
        self.last_name = last_name
        self.id_num = id_num
        self.year_grad = year_grad
        self.program_code = program_code
        self.verified = verified
        self.admin = admin
        self.date_created=date_created
        
    @classmethod   
    def get_all(cls):
        conn = get_db()
        cur = conn.cursor(cursor_factory=RealDictCursor)
        query = f"SELECT * FROM users"
        cur.execute(query)
        data = cur.fetchall()
        cur.close()
        return data
    
    @classmethod
    def get_specific_username(cls, first_name):
        conn = get_db()
        cur = conn.cursor(cursor_factory=RealDictCursor)
        query = "SELECT * FROM users WHERE first_name = %s"
        cur.execute(query, (first_name,))
        data = cur.fetchone()
        cur.close()
        if data:
            return cls(
                userID=data["userid"],
                email=data["email"],
                password=data["password"],
                first_name=data["first_name"],
                last_name=data["last_name"],
                id_num=data["id_num"],
                year_grad=data["year_grad"],
                program_code=data.get("program_code"),
                verified=data["verified"],
                admin=data["admin"],
                date_created=data["date_created"],
            )
        return None
    
    @classmethod
    def get_specific_email(cls, email):
        conn = get_db()
        cur = conn.cursor(cursor_factory=RealDictCursor)
        cur.execute("SELECT * FROM users WHERE email = %s", (email,))
        data = cur.fetchone()
        cur.close()

        if data:
            return cls(
                userID=data["userid"],
                email=data["email"],
                password=data["password"],
                first_name=data["first_name"],
                last_name=data["last_name"],
                id_num=data["id_num"],
                year_grad=data["year_grad"],
                program_code=data.get("program_code"),
                verified=data["verified"],
                admin=data["admin"],
                date_created=data["date_created"]
            )
        return None

    @classmethod
    def get_specific_id(cls, id_num):
        conn = get_db()
        cur = conn.cursor(cursor_factory=RealDictCursor)
        cur.execute("SELECT * FROM users WHERE id_num = %s", (id_num,))
        data = cur.fetchone()
        cur.close()

        if data:
            return cls(
                userID=data["userid"],
                email=data["email"],
                password=data["password"],
                first_name=data["first_name"],
                last_name=data["last_name"],
                id_num=data["id_num"],
                year_grad=data["year_grad"],
                program_code=data.get("program_code"),
                verified=data["verified"],
                admin=data["admin"],
                date_created=data["date_created"]
            )
        return None
    
    @classmethod
    def get_specific_userID(cls, userid):
        conn = get_db()
        cur = conn.cursor(cursor_factory=RealDictCursor)
        cur.execute("SELECT * FROM users WHERE userid = %s", (userid,))
        data = cur.fetchone()
        cur.close()

        if data:
            return cls(
                userID=data["userid"],
                email=data["email"],
                password=data["password"],
                first_name=data["first_name"],
                last_name=data["last_name"],
                id_num=data["id_num"],
                year_grad=data["year_grad"],
                program_code=data.get("program_code"),
                verified=data["verified"],
                admin=data["admin"],
                date_created=data["date_created"]
            )
        return None
    
    
    def add(self):
        conn = get_db()
        cur = conn.cursor(cursor_factory=RealDictCursor)
        
        password_hash = bcrypt.generate_password_hash(self.password).decode('utf-8')
        query = "INSERT INTO users (email, password, first_name, last_name, id_num, year_grad, program_code, verified, admin) VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s)"
        cur.execute(query, (self.email, password_hash, self.first_name, self.last_name, self.id_num, self.year_grad, self.program_code, self.verified, self.admin))
        conn.commit()
        cur.close()
        
    def check_password(self, password_attempt):
        return bcrypt.check_password_hash(self.password, password_attempt)    
    
    @classmethod
    def delete(cls, userid):
        conn = get_db()
        cur = conn.cursor(cursor_factory=RealDictCursor)
        query = f"DELETE FROM users WHERE userid = %s"
        cur.execute(query, (userid,))
        conn.commit()
        cur.close()
        
    @classmethod
    def update(cls, userID, email, first_name, last_name, id_num, year_grad, program_code=None, verified=False, admin=False, password=None):
        conn = get_db()
        cur = conn.cursor(cursor_factory=RealDictCursor)
        if password:
            password_hash = bcrypt.generate_password_hash(password).decode('utf-8')
            query = "UPDATE users SET email = %s, password = %s, first_name= %s, last_name= %s, id_num= %s, year_grad= %s, program_code= %s, verified= %s, admin= %s WHERE userid = %s"
            cur.execute(query, (email, password_hash, first_name, last_name, id_num, year_grad, program_code, verified, admin, userID))
        else:
            query = f"UPDATE users SET email = %s, first_name= %s, last_name= %s, id_num= %s, year_grad= %s, program_code= %s, verified= %s, admin= %s WHERE userid = %s"
            cur.execute(query, (email, first_name, last_name, id_num, year_grad, program_code, verified, admin, userID))
            
        conn.commit()
        cur.close()

    def get_id(self):
        return str(self.userID)
        
class TokenBlocklist():
    def __init__(self, id=None, jti=None, 
                 type=None, userID=None, 
                 created_at=None
                 ):
        self.id = id
        self.jti = jti
        self.type = type
        self.userID = userID
        self.created_at = created_at
        
    @classmethod   
    def get_all(cls):
        conn = get_db()
        cur = conn.cursor(cursor_factory=RealDictCursor)
        query = f"SELECT * FROM token_blocklist"
        cur.execute(query)
        data = cur.fetchall()
        cur.close()
        return data
    
    @classmethod
    def get_specific_id(cls, id):
        conn = get_db()
        cur = conn.cursor(cursor_factory=RealDictCursor)
        cur.execute("SELECT * FROM token_blocklist WHERE id = %s", (id,))
        data = cur.fetchone()
        cur.close()

        if data:
            return cls(
                id = data["id"],
                jti = data["jti"],
                type = data["type"],
                userID = data["user_id"],
                created_at = data["created_at"]
            )
        return None
    
    @classmethod
    def get_jti_id(cls, jti):
        conn = get_db()
        cur = conn.cursor(cursor_factory=RealDictCursor)
        cur.execute("SELECT id FROM token_blocklist WHERE jti = %s LIMIT 1", (jti,))
        data = cur.fetchone()
        cur.close()
        if data:
            return cls(
                id = data["id"],
            )
        return None
    
    @classmethod   
    def get_all_on_user(cls, userid):
        conn = get_db()
        cur = conn.cursor(cursor_factory=RealDictCursor)
        query = f"SELECT * FROM token_blocklist WHERE user_id = %s AND type = %s"
        cur.execute(query,(userid, "refresh"))
        data = cur.fetchall()
        cur.close()

        if data:
            return [cls(
            id=d["id"],
            jti=d["jti"],
            type=d["type"],
            userID=d["user_id"],
            created_at=d["created_at"]
        ) for d in data]
        return []
    
    def add(self):
        conn = get_db()
        cur = conn.cursor(cursor_factory=RealDictCursor)
        query = "INSERT INTO token_blocklist (jti, type, user_id) VALUES (%s, %s, %s)"
        cur.execute(query, (self.jti, self.type, self.userID))
        conn.commit()
        cur.close()
    
    @classmethod
    def delete(cls, userid, type):
        conn = get_db()
        cur = conn.cursor(cursor_factory=RealDictCursor)
        query = "DELETE FROM token_blocklist WHERE user_id = %s AND type = %s"
        cur.execute(query, (userid, type))
        conn.commit()
        cur.close()