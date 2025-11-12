from flask import jsonify, request
from app.models.fundraiser import Fundraiser
from . import fundraisers_bp
import traceback

@fundraisers_bp.route('/fundraisers', methods=['GET'])
def get_fundraisers():
    """Get all fundraisers, optionally filtered by status"""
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


@fundraisers_bp.route('/fundraisers', methods=['POST'])
def create_fundraiser():
    """Create a new fundraiser"""
    try:
        data = request.get_json() or {}

        required_fields = ['title', 'organizer_id']
        for field in required_fields:
            if field not in data or not data[field]:
                return jsonify({
                    'error': f'Missing required field: {field}',
                    'status': 'error'
                }), 400

        if not (bool(data.get('goal_money')) ^ bool(data.get('goal_date'))):
            return jsonify({
                'error': 'Must provide either goal_money or goal_date, not both',
                'status': 'error'
            }), 400

        fundraiser = Fundraiser.create(
            title=data['title'],
            organizer_id=data['organizer_id'],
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
        if 'goal_money' in data and 'goal_date' in data:
            return jsonify({
                'error': 'Cannot set both goal_money and goal_date',
                'status': 'error'
            }), 400
        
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
            fundraiser.save()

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