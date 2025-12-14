from flask import jsonify, request, Blueprint
from flask_jwt_extended import jwt_required, get_jwt_identity
from app.models.donor import Donor
from app.models.donation import Donation
from app.models.fundraiser import Fundraiser
import traceback

donations_bp = Blueprint('donations', __name__)

@donations_bp.route('/donations/create', methods=['POST'])
def create_donation():
    """
    Create a new donation record (Step 1 before PayMaya)
    
    Expected JSON structure:
    {
        "donor": {
            "firstName": "John",
            "lastName": "Doe",
            "email": "john@example.com",
            "organization": "Alumni 2020"  // optional
        },
        "donation": {
            "amount": 500.00,
            "message": "Good luck!",  // optional
            "isAnonymous": false,
            "hideAmount": false
        },
        "fundraiserId": "fund_0001"
    }
    
    Returns:
    {
        "success": true,
        "donation_id": "dona_0001",
        "donor_id": "don_0001",
        "message": "Donation record created successfully"
    }
    """
    try:
        data = request.get_json()
        
        # Validate required fields
        if not data:
            return jsonify({
                'success': False,
                'error': 'No data provided'
            }), 400
        
        donor_data = data.get('donor', {})
        donation_data = data.get('donation', {})
        fundraiser_id = data.get('fundraiserId')
        
        # Validate donor fields
        required_donor_fields = ['firstName', 'lastName', 'email']
        for field in required_donor_fields:
            if not donor_data.get(field):
                return jsonify({
                    'success': False,
                    'error': f'Missing required donor field: {field}'
                }), 400
        
        # Validate donation fields
        if not donation_data.get('amount'):
            return jsonify({
                'success': False,
                'error': 'Donation amount is required'
            }), 400
        
        if float(donation_data.get('amount', 0)) <= 0:
            return jsonify({
                'success': False,
                'error': 'Donation amount must be greater than 0'
            }), 400
        
        if not fundraiser_id:
            return jsonify({
                'success': False,
                'error': 'Fundraiser ID is required'
            }), 400
        
        # Verify fundraiser exists
        fundraiser = Fundraiser.get_specific_fundraiser(fundraiser_id)
        if not fundraiser:
            return jsonify({
                'success': False,
                'error': 'Fundraiser not found'
            }), 404
        
        # Check if fundraiser is active
        if fundraiser.approval != 'approved' or fundraiser.status != 'active':
            return jsonify({
                'success': False,
                'error': 'This fundraiser is not currently accepting donations'
            }), 400
        
        # Find or create donor
        donor = Donor.find_or_create(
            first_name=donor_data['firstName'],
            last_name=donor_data['lastName'],
            email=donor_data['email'],
            organization=donor_data.get('organization')
        )
        
        if not donor:
            return jsonify({
                'success': False,
                'error': 'Failed to create donor record'
            }), 500
        
        # Create donation record with 'pending' status
        donation = Donation.create(
            donor_id=donor.donor_id,
            fundraiser_id=fundraiser_id,
            amount=float(donation_data['amount']),
            message=donation_data.get('message'),
            is_anonymous=donation_data.get('isAnonymous', False),
            hide_amount=donation_data.get('hideAmount', False)
        )
        
        if not donation:
            return jsonify({
                'success': False,
                'error': 'Failed to create donation record'
            }), 500
        
        # Return success response
        # NOTE: Your teammate will add PayMaya integration here
        # They will use the donation_id to update the status after payment
        return jsonify({
            'success': True,
            'donation_id': donation.donation_id,
            'donor_id': donor.donor_id,
            'fundraiser_id': fundraiser_id,
            'amount': float(donation.amount),
            'status': donation.status,
            'message': 'Donation record created successfully'
        }), 201
        
    except ValueError as e:
        return jsonify({
            'success': False,
            'error': f'Invalid data format: {str(e)}'
        }), 400
    except Exception as e:
        print(f"Error creating donation: {str(e)}")
        traceback.print_exc()
        return jsonify({
            'success': False,
            'error': 'An error occurred while creating the donation'
        }), 500


@donations_bp.route('/donations/<fundraiser_id>', methods=['GET'])
def get_donations(fundraiser_id):
    """
    Get all donations for a specific fundraiser
    Query params:
    - include_anonymous: true/false (default: false)
    """
    try:
        include_anonymous = request.args.get('include_anonymous', 'false').lower() == 'true'
        
        donations = Donation.get_by_fundraiser(fundraiser_id, include_anonymous)
        
        # Format the response
        donations_list = []
        for donation in donations:
            donation_info = {
                'donation_id': donation['donation_id'],
                'amount': float(donation['amount']) if not donation['hide_amount'] else None,
                'message': donation['message'],
                'created_at': donation['created_at'].isoformat() if donation['created_at'] else None,
                'is_anonymous': donation['is_anonymous']
            }
            
            # Only include donor info if not anonymous
            if not donation['is_anonymous']:
                donation_info['donor'] = {
                    'first_name': donation['first_name'],
                    'last_name': donation['last_name'],
                    'organization': donation['organization']
                }
            
            donations_list.append(donation_info)
        
        return jsonify({
            'success': True,
            'donations': donations_list,
            'count': len(donations_list)
        }), 200
        
    except Exception as e:
        print(f"Error fetching donations: {str(e)}")
        traceback.print_exc()
        return jsonify({
            'success': False,
            'error': 'An error occurred while fetching donations'
        }), 500


@donations_bp.route('/donations/<donation_id>/status', methods=['PUT'])
def update_donation_status(donation_id):
    """
    Update donation status (used by PayMaya webhook/callback)
    
    Expected JSON:
    {
        "status": "completed" | "failed" | "cancelled",
        "paymaya_transaction_id": "...",  // optional
        "paymaya_checkout_id": "..."  // optional
    }
    """
    try:
        data = request.get_json()
        
        if not data or 'status' not in data:
            return jsonify({
                'success': False,
                'error': 'Status is required'
            }), 400
        
        status = data['status']
        valid_statuses = ['pending', 'completed', 'failed', 'cancelled']
        if status not in valid_statuses:
            return jsonify({
                'success': False,
                'error': f'Invalid status. Must be one of: {", ".join(valid_statuses)}'
            }), 400
        
        # Get the donation
        donation = Donation.get_by_id(donation_id)
        if not donation:
            return jsonify({
                'success': False,
                'error': 'Donation not found'
            }), 404
        
        # Update the status
        donation.update_status(
            status=status,
            paymaya_transaction_id=data.get('paymaya_transaction_id'),
            paymaya_checkout_id=data.get('paymaya_checkout_id')
        )
        
        return jsonify({
            'success': True,
            'donation': donation.to_dict(),
            'message': 'Donation status updated successfully'
        }), 200
        
    except Exception as e:
        print(f"Error updating donation status: {str(e)}")
        traceback.print_exc()
        return jsonify({
            'success': False,
            'error': 'An error occurred while updating the donation'
        }), 500


@donations_bp.route('/fundraisers/<fundraiser_id>/total', methods=['GET'])
def get_fundraiser_total(fundraiser_id):
    """Get total donations for a fundraiser"""
    try:
        total = Donation.get_total_by_fundraiser(fundraiser_id)
        
        return jsonify({
            'success': True,
            'fundraiser_id': fundraiser_id,
            'total_donations': total
        }), 200
        
    except Exception as e:
        print(f"Error fetching donation total: {str(e)}")
        traceback.print_exc()
        return jsonify({
            'success': False,
            'error': 'An error occurred while calculating total'
        }), 500
