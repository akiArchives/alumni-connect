from flask import jsonify, request
from app.models.fundraiser import Fundraiser
from . import fundraisers_bp
import traceback
from flask_jwt_extended import get_jwt_identity, jwt_required
from app.models.model import User

@fundraisers_bp.route('/fundraisers', methods=['GET'])
@jwt_required()
def get_fundraisers():
    """Get all fundraisers, optionally filtered by status"""
    try:
        status = request.args.get('status')
        approval = request.args.get('approval')

        # Fetch Fundraiser based on User ID (with Admin)
        user_id = get_jwt_identity()
        user = User.get_specific_userID(user_id)

        
        if status and approval:
            fundraisers = Fundraiser.find_by_status(status, approval)
        elif status:
            fundraisers = Fundraiser.find_by_status(status)
        else:
            fundraisers = Fundraiser.find_all()
        

        return jsonify({
            'fundraisers': [f.to_dict() for f in fundraisers],
            'count': len(fundraisers),
            'status': 'success'
        }), 200
    except Exception as e:
        print("ERROR in get_fundraisers:", e)
        traceback.print_exc()
        return jsonify({'error': str(e), 'status': 'error'}), 500


@fundraisers_bp.route('/fundraisers/<fundraiser_id>', methods=['GET'])
def get_fundraiser(fundraiser_id):
    """Get a specific fundraiser by ID"""
    try:
        fundraiser = Fundraiser.find_by_id(fundraiser_id)
        if not fundraiser:
            return jsonify({'error': 'Fundraiser not found', 'status': 'error'}), 404
        
        return jsonify({'fundraiser': fundraiser.to_dict(), 'status': 'success'}), 200
    except Exception as e:
        print(f"ERROR in get_fundraiser:")
        print(f"Error: {e}")
        traceback.print_exc()
        return jsonify({'error': str(e), 'status': 'error'}), 500
    

def get_current_user():
    userid = get_jwt_identity()
    return User.get_specific_userID(userid)


from flask_jwt_extended import jwt_required, get_jwt_identity
from app.models.model import User

@fundraisers_bp.route('/fundraisers', methods=['POST'])
@jwt_required()
def create_fundraiser():
    """Create a new fundraiser (requires login)"""
    try:
        # Get the currently logged-in user
        user_id = get_jwt_identity()
        user = User.get_specific_userID(user_id)
        if not user:
            return jsonify({'error': 'User not found', 'status': 'error'}), 404

        # Parse incoming data
        data = request.get_json() or {}

        # Validate title only (organizer_id now comes from login)
        if not data.get('title'):
            return jsonify({
                'error': 'Missing required field: title',
                'status': 'error'
            }), 400

        # Validate goal type (only one allowed)
        if not (bool(data.get('goal_money')) ^ bool(data.get('goal_date'))):
            return jsonify({
                'error': 'Must provide either goal_money or goal_date, not both',
                'status': 'error'
            }), 400

        # Create fundraiser linked to the logged-in user
        fundraiser = Fundraiser.create(
            title=data['title'],
            organizer_id=user.userID,  # automatically assigned
            goal_money=data.get('goal_money'),
            goal_date=data.get('goal_date'),
            description=data.get('description'),
            image=data.get('image')
        )

        return jsonify({
            'fundraiser': fundraiser.to_dict(),
            'message': 'Fundraiser created successfully',
            'status': 'success'
        }), 201

    except Exception as e:
        print(f"ERROR in create_fundraiser:")
        print(f"Error: {e}")
        traceback.print_exc()
        return jsonify({'error': str(e), 'status': 'error'}), 500



@fundraisers_bp.route('/fundraisers/<fundraiser_id>', methods=['PATCH'])
def update_fundraiser(fundraiser_id):
    """Update fundraiser fields - supports both partial and full updates"""
    try:
        data = request.get_json() or {}
        fundraiser = Fundraiser.find_by_id(fundraiser_id)
        if not fundraiser:
            return jsonify({'error': 'Fundraiser not found', 'status': 'error'}), 404

        updated = False

        # Update basic fields (title, description, image)
        if 'title' in data:
            fundraiser.title = data['title']
            updated = True
        
        if 'description' in data:
            fundraiser.description = data['description']
            updated = True
        
        if 'image' in data:
            fundraiser.image = data['image']
            updated = True

        # Update goal type - handle switching between goal_money and goal_date
        if data.get('goal_money') and data.get('goal_date'):
            return jsonify({'error': 'Cannot set both goal_money and goal_date'}), 400

        
        if 'goal_money' in data:
            fundraiser.goal_money = float(data['goal_money']) if data['goal_money'] else None
            fundraiser.goal_date = None  # Clear goal_date when setting goal_money
            updated = True
        
        if 'goal_date' in data:
            fundraiser.goal_date = data['goal_date']
            fundraiser.goal_money = None  # Clear goal_money when setting goal_date
            updated = True

        # Update status fields
        if 'fundraiser_status' in data:
            updated |= fundraiser.update_status(data['fundraiser_status'])
        
        if 'approval_status' in data:
            updated |= fundraiser.update_approval(data['approval_status'])
        
        if 'money_raised' in data:
            updated |= fundraiser.update_money_raised(float(data['money_raised']))

        if not updated:
            return jsonify({
                'message': 'No fields updated',
                'status': 'warning'
            }), 400

        # Save changes (assuming your model has a save method)
        # If not, you'll need to implement this in your Fundraiser model
        if hasattr(fundraiser, 'save'):
            fundraiser.update()

        return jsonify({
            'fundraiser': fundraiser.to_dict(),
            'message': 'Fundraiser updated successfully',
            'status': 'success'
        }), 200

    except Exception as e:
        print(f"ERROR in update_fundraiser:")
        print(f"Error: {e}")
        traceback.print_exc()
        return jsonify({'error': str(e), 'status': 'error'}), 500


@fundraisers_bp.route('/fundraisers/<fundraiser_id>', methods=['DELETE'])
def delete_fundraiser(fundraiser_id):
    """Delete a fundraiser"""
    try:
        fundraiser = Fundraiser.find_by_id(fundraiser_id)
        if not fundraiser:
            return jsonify({'error': 'Fundraiser not found', 'status': 'error'}), 404

        if fundraiser.delete():
            return jsonify({
                'message': 'Fundraiser deleted successfully',
                'status': 'success'
            }), 200
        else:
            return jsonify({
                'error': 'Failed to delete fundraiser',
                'status': 'error'
            }), 400

    except Exception as e:
        print(f"ERROR in delete_fundraiser:")
        print(f"Error: {e}")
        traceback.print_exc()
        return jsonify({'error': str(e), 'status': 'error'}), 500
    
@fundraisers_bp.route('/fundraisers/public', methods=['GET'])
def get_public_fundraisers():
    """Return all fundraisers for guests / public view"""
    try:
        status = request.args.get('status')
        approval = request.args.get('approval')

        if status and approval:
            fundraisers = Fundraiser.find_by_status(status, approval)
        elif status:
            fundraisers = Fundraiser.find_by_status(status)
        else:
            fundraisers = Fundraiser.find_all()

        return jsonify({
            'fundraisers': [f.to_dict() for f in fundraisers],
            'count': len(fundraisers),
            'status': 'success'
        }), 200
    except Exception as e:
        print("ERROR in get_public_fundraisers:", e)
        traceback.print_exc()
        return jsonify({'error': str(e), 'status': 'error'}), 500
