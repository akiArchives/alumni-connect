from datetime import datetime, timedelta, timezone
from flask import Flask, jsonify, request
import os
from database import init_db, bcrypt
from model import create_tables, User, TokenBlocklist
from email_validator import validate_email, EmailNotValidError
from flask_jwt_extended import JWTManager, create_access_token, create_refresh_token, get_jwt, get_jwt_identity, jwt_required, set_access_cookies, set_refresh_cookies, unset_jwt_cookies
from config import DB_USERNAME, DB_PASSWORD, DB_NAME, DB_HOST, DB_PORT, SECRET_KEY, JWT_SECRET_KEY

app = Flask(__name__)
app.config['SECRET_KEY'] = SECRET_KEY
app.config["DATABASE_URI"] = f"postgresql://{DB_USERNAME}:{DB_PASSWORD}@{DB_HOST}:{DB_PORT}/{DB_NAME}"
app.config['JWT_SECRET_KEY']  = JWT_SECRET_KEY
app.config["JWT_TOKEN_LOCATION"] = ["cookies"]
# Make JWT cookie "secure" configurable for local development vs production.
# If the environment variable JWT_COOKIE_SECURE is set (true/1/yes), honor it.
# Otherwise, only enable secure cookies when FLASK_ENV == 'production'.
jwt_secure_env = os.getenv("JWT_COOKIE_SECURE")
if jwt_secure_env is not None:
    app.config["JWT_COOKIE_SECURE"] = jwt_secure_env.lower() in ("1", "true", "yes")
else:
    app.config["JWT_COOKIE_SECURE"] = os.getenv("FLASK_ENV", "development") == "production"

app.config["JWT_COOKIE_SAMESITE"] = "Lax"
app.config["JWT_COOKIE_HTTPONLY"] = True
app.config["JWT_COOKIE_CSRF_PROTECT"] = True

init_db(app)
bcrypt.init_app(app)
jwt = JWTManager(app)

# with app.app_context():
#    create_tables('database.sql')

@jwt.token_in_blocklist_loader
def check_if_token_revoked(jwt_header, jwt_payload: dict) -> bool:
    jti = jwt_payload["jti"]
    token = TokenBlocklist.get_jti_id(jti)
    print(token)
    return token is not None
    
@app.route("/api/signup", methods=["POST"])
def signup():
    data = request.get_json()
    first_name = data.get("first_name")
    last_name = data.get("last_name")
    id_num = data.get("id_num")
    year_grad = data.get("year_grad")
    email = data.get("email")
    password = data.get("password")
    verified = False
    admin = False
    
    try:
        validate_email(email)
    except EmailNotValidError as e:
        return jsonify(success=False, field="email", error=str(e)), 409
        
    try:
        if User.get_specific_email(email):
            return jsonify(success=False, field="email", error="Email address already exist"), 409
        
        if User.get_specific_id(id_num):
            return jsonify(success=False, field="id_num", error="ID Number already used"), 409
        
        new_user = User(first_name=first_name, last_name=last_name, 
                        id_num=id_num, year_grad=year_grad, 
                        email=email, password=password, 
                        verified=verified, admin=admin)
        new_user.add()
    except Exception as e:
                return jsonify(success=False, error=str(e)), 500
    
    return jsonify(success=True, msg="User created successfully"), 201
    
    
@jwt.user_identity_loader
def user_identity_lookup(identity):
    return identity

@jwt.user_lookup_loader
def user_lookup_callback(_jwt_header, jwt_data):
    identity = jwt_data["sub"]
    print(identity)
    return User.get_specific_userID(identity)
    
@app.route("/api/login", methods=["POST"])
def login():
    data = request.get_json()
    email = data.get("email")
    password = data.get("password")
    remember = data.get("remember", False)

    user = User.get_specific_email(email)
    print(user)
    if not user:
        return jsonify(success=False, field="email", error="Email does not exist."), 401
    
    print(user.check_password(password_attempt=password))
    print(password)
    if not user.check_password(password_attempt=password):
        return jsonify(success=False, field="password", error="Wrong password sent."), 401

    access_token = create_access_token(
        identity=str(user.userID),
        additional_claims={
            "type": "access",
        },
        expires_delta=timedelta(minutes=20)
    )

    refresh_token = create_refresh_token(
        identity=str(user.userID),
        additional_claims={
            "type": "refresh",
        },
        expires_delta=timedelta(days=30 if remember else 7)
    )
    resp = jsonify(success=True, msg="Logged in successfully")
    set_access_cookies(resp, access_token)
    set_refresh_cookies(resp, refresh_token)
    return resp, 200

@app.route("/api/refresh", methods=["POST"])
@jwt_required(refresh=True)
def refresh():
    user_id = get_jwt_identity()
    access_expires = timedelta(minutes=20)

    access_token = create_access_token(
        identity=user_id,
        additional_claims={"type": "access"},
        expires_delta=access_expires
    )

    resp = jsonify(msg="Access Token refreshed")
    set_access_cookies(resp, access_token)
    return resp, 200

@app.route("/api/logout", methods=["DELETE"])
@jwt_required(verify_type=False)
def modify_token():
    user_id = get_jwt_identity()
    token = get_jwt()
    jti = token["jti"]
    ttype = token["type"]
    now = datetime.now(timezone.utc)
    try:
        tokens = TokenBlocklist.get_all_on_user(user_id)
        
        for t in tokens:
            TokenBlocklist.delete(userid=t.userID, type="refresh")
            pass
        
        new_token=TokenBlocklist(jti=jti, type=ttype, userID=user_id, created_at=now)
        new_token.add()
        resp = jsonify(msg="All tokens revoked")
        unset_jwt_cookies(resp)
        return resp, 200
    except Exception as e:
        return jsonify(msg= str(e))
    

@app.route("/api/protected", methods=["GET"])
@jwt_required()
def protected():
    current_user = get_jwt_identity()
    print(current_user)
    
    user = User.get_specific_userID(userid=current_user)
    print(user.userID, user.first_name, user.last_name, user.id_num, user.year_grad, user.email, user.password, user.verified)
    if not user:
        return jsonify(msg="User not found"), 404
    
    full_name = f"{user.first_name} {user.last_name}"
    print(full_name)
    
    status = "unverified"
    
    if user.admin:
        status = "admin"
    elif user.verified:
        status = "verified"
    else: 
        status= "unverified"

    return jsonify(logged_in_as=full_name, status=status), 200