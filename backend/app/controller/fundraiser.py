from flask import jsonify, request
from app.models.fundraiser import Fundraiser  # <-- Import your model
from . import fundraisers_bp
import traceback

@fundraisers_bp.route('/fundraisers', methods=['GET'])
def get_fundraisers():
    """Get all fundraisers, optionally filtered by status"""
    try:
        status = request.args.get('status')  # ?status=active or ?status=completed
        approval = request.args.get('approval')  # ?approval=approved

        if status and approval:
            fundraisers = Fundraiser.find_by_status(status, approval)
        elif status:
            fundraisers = Fundraiser.find_by_status(status)
        else:
            fundraisers = Fundraiser.find_all()  # ← returns ALL fundraisers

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

# might update this when implementing forms
@fundraisers_bp.route('/fundraisers', methods=['POST'])
def create_fundraiser():
    """Create a new fundraiser"""
    try:
        data = request.get_json() or {}

        # Validate required fields
        required_fields = ['title', 'organizer']
        for field in required_fields:
            if field not in data or not data[field]:
                return jsonify({
                    'error': f'Missing required field: {field}',
                    'status': 'error'
                }), 400

        # Must provide either goal_money or goal_date (but not both)
        if not (bool(data.get('goal_money')) ^ bool(data.get('goal_date'))):
            return jsonify({
                'error': 'Must provide either goal_money or goal_date, not both',
                'status': 'error'
            }), 400

        # Create fundraiser using the model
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
    """Update fundraiser fields (status, approval, or money_raised)"""
    try:
        data = request.get_json() or {}
        fundraiser = Fundraiser.find_by_id(fundraiser_id)
        if not fundraiser:
            return jsonify({'error': 'Fundraiser not found', 'status': 'error'}), 404

        # Handle partial updates
        updated = False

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

        return jsonify({
            'fundraiser': fundraiser.to_dict(),
            'message': 'Fundraiser updated successfully',
            'status': 'success'
        }), 200

    except Exception as e:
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
        print
        return jsonify({'error': str(e), 'status': 'error'}), 500
