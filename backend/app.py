from datetime import timedelta
from flask import Flask, jsonify, request
from model import Users
from database import db, bcrypt

from email_validator import validate_email, EmailNotValidError
from flask_jwt_extended import JWTManager, create_access_token, create_refresh_token, get_jwt_identity, jwt_required, set_access_cookies, set_refresh_cookies

app = Flask(__name__)
app.config['SECRET_KEY'] ="8032785932b3529bd35de5720cdf29dc98a02d1157a8286606f87dd9c58e342e"
app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///project.db"
app.config['JWT_SECRET_KEY']  = "be2656acd42c1bb04d2cd554a7f96367ad998b29bb7116b6f5faf777b7d8f01f"
app.config["JWT_TOKEN_LOCATION"] = ["cookies"]
app.config["JWT_COOKIE_SECURE"] = False
app.config["JWT_COOKIE_SAMESITE"] = "Lax"
app.config["JWT_COOKIE_HTTPONLY"] = True

bcrypt.init_app(app)
db.init_app(app)
jwt = JWTManager(app)

with app.app_context():
    db.create_all()
    print("Created database")
    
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
    
    required_fields = ["first_name", "last_name", "id_num", "year_grad", "email", "password"]

    missing = [field for field in required_fields if not data.get(field)]
    if missing:
        return jsonify({"error": f"Missing fields: {', '.join(missing)}"}), 400
    
    try:
        validate_email(email)
    except EmailNotValidError as e:
        return jsonify({"error": str(e)}), 400
    
    if db.session.query(Users).filter_by(email=email).one_or_none():
        return jsonify({"error": "Email already exists"}), 400
    
    password_hash = bcrypt.generate_password_hash(password).decode('utf-8')
    
    new_user = Users(first_name=first_name, last_name=last_name, 
                     id_num=id_num, year_grad=year_grad, 
                     email=email, password=password_hash, verified=verified)
    db.session.add(new_user)
    db.session.commit()
    
    return jsonify({"msg": "User created successfully", "user_id": new_user.id}), 201
    
    
@jwt.user_identity_loader
def user_identity_lookup(identity):
    return identity

@jwt.user_lookup_loader
def user_lookup_callback(_jwt_header, jwt_data):
    identity = jwt_data["sub"]
    return Users.query.filter_by(id=identity).one_or_none()
    
@app.route("/api/login", methods=["POST"])
def login():
    email = request.json.get("email", None)
    password = request.json.get("password", None)
    remember = request.json.get("remember", False)
    
    users = Users.query.all()
    for user in users:
        print(user.id, user.first_name, user.last_name, user.email, user.password, user.verified)
    print("Email:", email)
    user = Users.query.filter_by(email=email).first()
    print("User found:", user)

    if user:
        print("Stored password:", user.password)
        print("Check password result:", user.check_password(password))
    
    # Authenticate login
    if not user or not user.check_password(password):
        return jsonify({"msg": "Wrong username or password"}), 401

    #Refresh refresh token
    refresh_expires = timedelta(days=30 if remember else 1)

    # Create access tokens
    access_token = create_access_token(identity=str(user.id), expires_delta=timedelta(minutes=20))
    refresh_token = create_refresh_token(identity=str(user.id), expires_delta=refresh_expires)
    resp = jsonify({"msg": "Logged in!"})
    # Set access cookies
    set_access_cookies(resp, access_token)
    set_refresh_cookies(resp, refresh_token)
    # Return response for fetching
    return resp, 200

# Refreshes token when Access key expires
@app.route("/api/refreshCredentials", methods=["POST"])
@jwt_required(refresh=True)
def refreshCredentials():
    user = get_jwt_identity()
    # Remake and set access token
    access_token = create_access_token(identity=user, expires_delta=timedelta(minutes=20))
    resp = jsonify({'msg': 'Token refreshed'})
    set_access_cookies(resp, access_token)
    return resp, 200


# Protect a route with jwt_required, which will kick out requests
# without a valid JWT present.
# Can be used for user profile
@app.route("/api/protected", methods=["GET"])
@jwt_required()
def protected():
    # Access the identity of the current user with get_jwt_identity
    current_user = get_jwt_identity()
    print(current_user)
    
    user = Users.query.get(current_user)
    print(user.id, user.first_name, user.last_name, user.email, user.password, user.verified)
    
    full_name = f"{user.first_name} {user.last_name}"
    print(full_name)
    
    return jsonify(logged_in_as=full_name), 200

@app.route("/api/hello")
def hello_world():
    return jsonify("Hello, World!")

