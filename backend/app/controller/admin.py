from flask import jsonify, request
from flask_jwt_extended import jwt_required, get_jwt_identity
from app.models.model import User
from app.models.fundraiser import Fundraiser
from app.database import get_db
from psycopg2.extras import RealDictCursor
from datetime import datetime, timedelta
from . import admin_bp
from app import mail
from flask_mail import Message
from app.controller.auth import refresh
from flask import render_template


def is_admin():
    """Check if current user is admin"""
    user_id = get_jwt_identity()
    user = User.get_specific_userID(user_id)
    return user and user.admin


@admin_bp.route("/admin/users", methods=["GET"])
@jwt_required()
def get_all_users():
    """Get all users with their fundraiser counts"""
    if not is_admin():
        return jsonify(success=False, error="Unauthorized - Admin access required"), 403
    
    try:
        conn = get_db()
        cur = conn.cursor(cursor_factory=RealDictCursor)
        
        query = """
            SELECT 
                u.userid,
                u.first_name,
                u.last_name,
                u.email,
                u.id_num,
                u.year_grad,
                u.verified,
                u.admin,
                u.date_created,
                COUNT(f.fundraiser_id) as fundraiser_count
            FROM users u
            LEFT JOIN fundraiser f ON u.userid = f.organizer_id
            WHERE NOT u.admin
            GROUP BY u.userid
            ORDER BY u.date_created DESC
        """
        cur.execute(query)
        users = cur.fetchall()
        cur.close()
        
        return jsonify(success=True, users=users), 200
    except Exception as e:
        return jsonify(success=False, error=str(e)), 500

@admin_bp.route("/admin/users/<user_id>")
@jwt_required()
def get_user(user_id):
    if not is_admin:
        return jsonify(success=False, error="Unauthorized - Admin access required"), 403
    try:
        user = User.get_specific_userID(userid = user_id)
        if not user:
            return jsonify(msg="User not found"), 404
        
        full_name = f"{user.first_name} {user.last_name}"
        
        if user.admin:
            status = "Admin"
        elif user.verified:
            status = "Verified"
        elif not user.verified: 
            status = "Unverified"
        return jsonify(success=True, 
                       name=full_name, status=status, 
                       email=user.email, id_num=user.id_num, 
                       year_grad=user.year_grad
                       )
    except Exception as e:
        return jsonify(success=False, error=str(e)), 500
        

@admin_bp.route("/admin/users/<user_id>/verify", methods=["PATCH"])
@jwt_required()
def verify_user(user_id):
    """Verify or unverify a user account"""
    if not is_admin():
        return jsonify(success=False, error="Unauthorized - Admin access required"), 403
    
    try:
        data = request.get_json()
        verified = data.get("verified", True)
        
        conn = get_db()
        cur = conn.cursor(cursor_factory=RealDictCursor)
        
        query = "UPDATE users SET verified = %s WHERE userid = %s RETURNING userid, verified"
        cur.execute(query, (verified, user_id))
        result = cur.fetchone()
        if not result:
            cur.close()
            return jsonify(success=False, error="User not found"), 404
            
        conn.commit()
        cur.close()
        
        return jsonify(success=True, user=result, message=f"User {'verified' if verified else 'unverified'} successfully"), 200
    except Exception as e:
        return jsonify(success=False, error=str(e)), 500
    
    
@admin_bp.route("/admin/users/<user_id>/message", methods=["POST"])
@jwt_required()
def verification_sg(user_id):
    recipient = User.get_specific_userID(user_id)
    print(recipient)
    data = request.get_json()
    unverifyReason = data.get("unverifyReason", "")
    if not recipient:
        return jsonify(success=False, error="User not found"), 404
    
    recipient_email = recipient.email
    name = f"{recipient.first_name} {recipient.last_name}"

    html_body = render_template(
        "emails/VerificationEmail.html",
        name=name,
        verified=recipient.verified,
        status="Verified" if recipient.verified else "Unverified",
        unverify_reason=unverifyReason
)
        
    msg = Message(
                    subject="Account Status Update",
                    sender="no-reply@example.com",
                    recipients=[recipient_email],
                    html=html_body
                )
    mail.send(msg)
    
    return jsonify(success=True)

@admin_bp.route("/admin/fundraisers", methods=["GET"])
@jwt_required()
def get_all_fundraisers():
    """Get all fundraisers with organizer information"""
    if not is_admin():
        return jsonify(success=False, error="Unauthorized - Admin access required"), 403
    
    try:
        conn = get_db()
        cur = conn.cursor(cursor_factory=RealDictCursor)
        
        query = """
            SELECT 
                f.fundraiser_id,
                f.title,
                f.organizer_id,
                u.first_name || ' ' || u.last_name as organizer_name,
                f.goal_money,
                f.goal_date,
                f.money_raised,
                f.fundraiser_status,
                f.approval_status,
                f.description,
                f.image,
                f.time_created
            FROM fundraiser f
            LEFT JOIN users u ON f.organizer_id = u.userid
            ORDER BY f.time_created DESC
        """
        cur.execute(query)
        fundraisers = cur.fetchall()
        cur.close()
        
        return jsonify(success=True, fundraisers=fundraisers), 200
    except Exception as e:
        return jsonify(success=False, error=str(e)), 500


@admin_bp.route("/admin/fundraisers/<fundraiser_id>/approve", methods=["PATCH"])
@jwt_required()
def approve_fundraiser(fundraiser_id):
    """Approve or unapprove a fundraiser"""
    if not is_admin():
        return jsonify(success=False, error="Unauthorized - Admin access required"), 403
    
    try:
        data = request.get_json()
        approval_status = data.get("approval_status", "approved")
        
        if approval_status not in ["approved", "unapproved"]:
            return jsonify(success=False, error="Invalid approval status"), 400
        
        conn = get_db()
        cur = conn.cursor(cursor_factory=RealDictCursor)
        
        query = "UPDATE fundraiser SET approval_status = %s WHERE fundraiser_id = %s RETURNING fundraiser_id, approval_status"
        cur.execute(query, (approval_status, fundraiser_id))
        result = cur.fetchone()
        
        if not result:
            cur.close()
            return jsonify(success=False, error="Fundraiser not found"), 404
        
        conn.commit()
        cur.close()
        
        return jsonify(success=True, fundraiser=result, message=f"Fundraiser {approval_status} successfully"), 200
    except Exception as e:
        return jsonify(success=False, error=str(e)), 500


@admin_bp.route("/admin/donations", methods=["GET"])
@jwt_required()
def get_all_donations():
    """Get all donations"""
    if not is_admin():
        return jsonify(success=False, error="Unauthorized - Admin access required"), 403
    
    try:
        conn = get_db()
        cur = conn.cursor(cursor_factory=RealDictCursor)
        
        query = """
            SELECT 
                dn.donation_id,
                dr.donor_id,
                dr.first_name,
                dr.last_name,
                dr.email,
                dr.organization,
                dn.amount,
                dn.is_anonymous,
                dn.hide_amount,
                dn.message,
                dn.status,
                dn.paymaya_reference_number,
                dn.created_at,
                dn.fundraiser_id,
                f.title as fundraiser_title
            FROM donations dn
            JOIN donors dr ON dn.donor_id = dr.donor_id
            LEFT JOIN fundraiser f ON dn.fundraiser_id = f.fundraiser_id
            ORDER BY dn.created_at DESC
        """
        cur.execute(query)
        donations = cur.fetchall()
        cur.close()
        
        return jsonify(success=True, donations=donations), 200
    except Exception as e:
        return jsonify(success=False, error=str(e)), 500


@admin_bp.route("/admin/stats", methods=["GET"])
@jwt_required()
def get_admin_stats():
    """Get statistics for admin dashboard"""
    if not is_admin():
        return jsonify(success=False, error="Unauthorized - Admin access required"), 403
    
    try:
        conn = get_db()
        cur = conn.cursor(cursor_factory=RealDictCursor)
        
        # Get user stats
        cur.execute("SELECT COUNT(*) as count FROM users WHERE verified = true AND admin = false")
        verified_users = cur.fetchone()['count']
        
        cur.execute("SELECT COUNT(*) as count FROM users WHERE verified = false AND admin = false")
        unverified_users = cur.fetchone()['count']
        
        # Get fundraiser stats
        cur.execute("SELECT COUNT(*) as count FROM fundraiser WHERE fundraiser_status = 'active' AND approval_status = 'approved'")
        ongoing_fundraisers = cur.fetchone()['count']
        
        cur.execute("SELECT COUNT(*) as count FROM fundraiser WHERE fundraiser_status = 'completed'")
        completed_fundraisers = cur.fetchone()['count']
        
        cur.execute("SELECT COUNT(*) as count FROM fundraiser WHERE approval_status = 'unapproved'")
        pending_fundraisers = cur.fetchone()['count']
        
        cur.close()
        
        stats = {
            "verified_users": verified_users,
            "unverified_users": unverified_users,
            "ongoing_fundraisers": ongoing_fundraisers,
            "completed_fundraisers": completed_fundraisers,
            "pending_fundraisers": pending_fundraisers
        }
        
        return jsonify(success=True, stats=stats), 200
    except Exception as e:
        return jsonify(success=False, error=str(e)), 500


@admin_bp.route("/admin/graphs/fundraisers", methods=["GET"])
@jwt_required()
def get_fundraisers_graph_data():
    """Get fundraiser statistics grouped by month for graphs"""
    if not is_admin():
        return jsonify(success=False, error="Unauthorized - Admin access required"), 403
    
    try:
        conn = get_db()
        cur = conn.cursor(cursor_factory=RealDictCursor)
        
        # Get last 12 months of fundraiser data
        query = """
            SELECT 
                TO_CHAR(time_created, 'Mon') as month,
                TO_CHAR(time_created, 'YYYY-MM') as sort_key,
                COUNT(CASE WHEN fundraiser_status = 'completed' THEN 1 END) as completed,
                COUNT(CASE WHEN approval_status = 'unapproved' THEN 1 END) as pending
            FROM fundraiser
            WHERE time_created >= NOW() - INTERVAL '12 months'
            GROUP BY TO_CHAR(time_created, 'Mon'), TO_CHAR(time_created, 'YYYY-MM')
            ORDER BY sort_key ASC
        """
        cur.execute(query)
        data = cur.fetchall()
        cur.close()
        
        return jsonify(success=True, data=data), 200
    except Exception as e:
        return jsonify(success=False, error=str(e)), 500


@admin_bp.route("/admin/graphs/users", methods=["GET"])
@jwt_required()
def get_users_graph_data():
    """Get user statistics grouped by month for graphs"""
    if not is_admin():
        return jsonify(success=False, error="Unauthorized - Admin access required"), 403
    
    try:
        conn = get_db()
        cur = conn.cursor(cursor_factory=RealDictCursor)
        
        # Get last 12 months of user data
        query = """
            SELECT 
                TO_CHAR(date_created, 'Mon') as month,
                TO_CHAR(date_created, 'YYYY-MM') as sort_key,
                COUNT(CASE WHEN verified = true THEN 1 END) as verified,
                COUNT(CASE WHEN verified = false THEN 1 END) as unverified
            FROM users
            WHERE date_created >= NOW() - INTERVAL '12 months' AND admin =false
            GROUP BY TO_CHAR(date_created, 'Mon'), TO_CHAR(date_created, 'YYYY-MM')
            ORDER BY sort_key ASC
        """
        cur.execute(query)
        data = cur.fetchall()
        cur.close()
        
        return jsonify(success=True, data=data), 200
    except Exception as e:
        return jsonify(success=False, error=str(e)), 500
