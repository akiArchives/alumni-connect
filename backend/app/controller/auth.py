from datetime import datetime, timedelta, timezone
from flask import jsonify, request
from app.models.model import User, TokenBlocklist
from email_validator import validate_email, EmailNotValidError
from flask_jwt_extended import (
    create_access_token, create_refresh_token, get_jwt, 
    get_jwt_identity, jwt_required, set_access_cookies, 
    set_refresh_cookies, unset_jwt_cookies, get_jti
)
from . import auth_bp

def setup_jwt_handlers(jwt):
    """Setup JWT callbacks - called from create_app"""
    
    @jwt.token_in_blocklist_loader
    def check_if_token_revoked(jwt_header, jwt_payload: dict) -> bool:
        jti = jwt_payload["jti"]
        token = TokenBlocklist.get_jti_id(jti)
        return token is not None
    
    @jwt.user_identity_loader
    def user_identity_lookup(identity):
        return identity

    @jwt.user_lookup_loader
    def user_lookup_callback(_jwt_header, jwt_data):
        identity = jwt_data["sub"]
        return User.get_specific_userID(identity)


@auth_bp.route("/signup", methods=["POST"])
def signup():
    data = request.get_json()
    first_name = data.get("first_name")
    last_name = data.get("last_name")
    id_num = data.get("id_num")
    year_grad = data.get("year_grad")
    program_code = data.get("program_code")
    email = data.get("email")
    password = data.get("password")
    verified = data.get("verified")
    admin = data.get("admin")
    
    try:
        validate_email(email)
    except EmailNotValidError as e:
        return jsonify(success=False, field="email", error=str(e)), 409
        
    try:
        if User.get_specific_email(email):
            return jsonify(success=False, field="email", error="Email address already exist"), 409
        
        if User.get_specific_id(id_num):
            return jsonify(success=False, field="id_num", error="ID Number already used"), 409
        
        new_user = User(
            first_name=first_name, last_name=last_name, 
            id_num=id_num, year_grad=year_grad, 
            program_code=program_code,
            email=email, password=password, 
            verified=verified, admin=admin
        )
        new_user.add()
    except Exception as e:
        return jsonify(success=False, error=str(e)), 500
    
    return jsonify(success=True, msg="User created successfully"), 201


@auth_bp.route("/login", methods=["POST"])
def login():
    data = request.get_json()
    email = data.get("email")
    password = data.get("password")
    remember = data.get("remember", False)

    user = User.get_specific_email(email)
    if not user:
        return jsonify(success=False, field="email", error="Email does not exist."), 401
    
    if not user.check_password(password_attempt=password):
        return jsonify(success=False, field="password", error="Wrong password sent."), 401

    refresh_token = create_refresh_token(
        identity=str(user.userID),
        additional_claims={"type": "refresh"},
        expires_delta=timedelta(days=30 if remember else 7)
    )
    refresh_jti = get_jti(refresh_token)
    
    access_token = create_access_token(
        identity=str(user.userID),
        additional_claims={"type": "access", "refresh_jti": refresh_jti},
        expires_delta=timedelta(minutes=20)
    )

    resp = jsonify(success=True, msg="Logged in successfully")
    set_access_cookies(resp, access_token)
    set_refresh_cookies(resp, refresh_token)
    return resp, 200


@auth_bp.route("/refresh", methods=["POST"])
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


@auth_bp.route("/logout", methods=["DELETE"])
@jwt_required(verify_type=False)
def modify_token():
    user_id = get_jwt_identity()
    token = get_jwt()
    jti = token["jti"]
    refresh_jti = token.get("refresh_jti")
    ttype = token["type"]
    now = datetime.now(timezone.utc)
    
    try:
        new_token = TokenBlocklist(
            jti=jti, type=ttype, 
            userID=user_id, created_at=now
        )
        new_token.add()
        if refresh_jti:
            TokenBlocklist(
                    jti=refresh_jti,
                    type="refresh",
                    userID=user_id,
                    created_at=now
                ).add()

        
        resp = jsonify(msg=f"{ttype.capitalize()} and Refresh token revoked")
        unset_jwt_cookies(resp)
        return resp, 200
    except Exception as e:
        return jsonify(msg=str(e)), 500

@auth_bp.route("/protected", methods=["GET"])
@jwt_required()
def protected_info():
    current_user = get_jwt_identity()
    
    user = User.get_specific_userID(userid=current_user)
    if not user:
        return jsonify(msg="User not found"), 404
    
    full_name = f"{user.first_name} {user.last_name}"
    
    if user.admin:
        status = "admin"
    elif user.verified:
        status = "verified"
    else: 
        status = "unverified"

    return jsonify(
        logged_in_as=full_name, 
        status=status, 
        is_admin=user.admin,
        first_name=user.first_name,
        last_name=user.last_name,
        email=user.email,
        id_num=user.id_num,
        year_grad=user.year_grad,
        program_code=user.program_code,
        date_created=user.date_created
    ), 200