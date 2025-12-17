from flask import jsonify, request, Blueprint, current_app
from flask_jwt_extended import jwt_required, get_jwt_identity
from app.models.donor import Donor
from app.models.donation import Donation
from app.models.fundraiser import Fundraiser
from app.services.paymaya import PayMayaService
import traceback
import uuid

donations_bp = Blueprint('donations', __name__)

@donations_bp.route('/donations/create', methods=['POST'])
def create_donation():
    """
    Create a new donation and initiate PayMaya checkout
    
    Expected JSON:
    {
        "donor": {
            "firstName": "John",
            "lastName": "Doe",
            "email": "john@example.com",
            "organization": "Alumni 2020"
        },
        "donation": {
            "amount": 500.00,
            "message": "Good luck!",
            "isAnonymous": false,
            "hideAmount": false
        },
        "fundraiserId": "fund_0001"
    }
    
    Returns:
    {
        "success": true,
        "donation_id": "dona_0001",
        "checkout_url": "https://paymaya.com/checkout/...",
        "checkout_id": "..."
    }
    """
    try:
        data = request.get_json()
        
        if not data:
            return jsonify({'success': False, 'error': 'No data provided'}), 400
        
        donor_data = data.get('donor', {})
        donation_data = data.get('donation', {})
        fundraiser_id = data.get('fundraiserId')
        
        # Validate required fields
        required_donor_fields = ['firstName', 'lastName', 'email']
        for field in required_donor_fields:
            if not donor_data.get(field):
                return jsonify({
                    'success': False,
                    'error': f'Missing required donor field: {field}'
                }), 400
        
        if not donation_data.get('amount') or float(donation_data.get('amount', 0)) <= 0:
            return jsonify({
                'success': False,
                'error': 'Donation amount must be greater than 0'
            }), 400
        
        if not fundraiser_id:
            return jsonify({'success': False, 'error': 'Fundraiser ID is required'}), 400
        
        # Verify fundraiser exists and is active
        fundraiser = Fundraiser.find_by_id(fundraiser_id)
        if not fundraiser:
            return jsonify({'success': False, 'error': 'Fundraiser not found'}), 404
        
        if fundraiser.approval_status != 'approved' or fundraiser.fundraiser_status != 'active':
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
            return jsonify({'success': False, 'error': 'Failed to create donor record'}), 500
        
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
            return jsonify({'success': False, 'error': 'Failed to create donation record'}), 500
        
        # Generate PayMaya reference number
        reference_number = str(uuid.uuid4())
        
        # Create PayMaya checkout
        frontend_url = current_app.config.get('FRONTEND_URL', 'http://localhost:5000')
        
        checkout_result = PayMayaService.create_checkout(
            donation_id=donation.donation_id,
            amount=float(donation_data['amount']),
            donor_name=f"{donor_data['firstName']} {donor_data['lastName']}",
            donor_email=donor_data['email'],
            fundraiser_title=fundraiser.title,
            success_url=f"{frontend_url}/donation/success?donation_id={donation.donation_id}",
            failure_url=f"{frontend_url}/donation/failure?donation_id={donation.donation_id}",
            cancel_url=f"{frontend_url}/fundraiser/{fundraiser_id}/donate",
            reference_number=reference_number
        )
        
        if not checkout_result.get('success'):
            error_msg = checkout_result.get('error', 'Unknown error')
            error_details = checkout_result.get('details', {})
            return jsonify({
                'success': False,
                'error': 'Failed to create PayMaya checkout',
                'details': error_msg,
                'paymaya_details': error_details
            }), 500
        
        checkout_data = checkout_result['data']
        
        # Update donation with PayMaya checkout ID and reference number
        donation.update_status(
            status='pending',
            paymaya_checkout_id=checkout_data.get('checkoutId')
        )
        donation.update_reference_number(reference_number)
        
        # PayMaya returns the checkout URL in the 'redirectUrl' field
        checkout_url = checkout_data.get('redirectUrl')
        
        return jsonify({
            'success': True,
            'donation_id': donation.donation_id,
            'checkout_url': checkout_url,
            'checkout_id': checkout_data.get('checkoutId'),
            'reference_number': reference_number,
            'message': 'Donation record created, redirecting to payment'
        }), 201
        
    except ValueError as e:
        return jsonify({'success': False, 'error': f'Invalid data format: {str(e)}'}), 400
    except Exception as e:
        print(f"Error creating donation: {str(e)}")
        traceback.print_exc()
        return jsonify({
            'success': False,
            'error': 'An error occurred while creating the donation'
        }), 500


@donations_bp.route('/donations/webhook', methods=['POST'])
def paymaya_webhook():
    """
    PayMaya webhook endpoint
    Receives payment notifications from PayMaya
    """
    try:
        data = request.get_json()
        
        # Extract data from webhook
        checkout_id = data.get('id')
        status = data.get('status')  # SUCCESS, FAILED, EXPIRED, etc.
        payment_id = data.get('paymentId')
        request_reference_number = data.get('requestReferenceNumber')
        
        if not checkout_id or not status:
            return jsonify({'success': False, 'error': 'Invalid webhook data'}), 400
        
        # Find donation by checkout ID or request reference number
        donation = Donation.get_by_checkout_id(checkout_id) or \
                   Donation.get_by_id(request_reference_number)
        
        if not donation:
            return jsonify({'success': False, 'error': 'Donation not found'}), 404
        
        # Map PayMaya status to our status
        status_mapping = {
            'PAYMENT_SUCCESS': 'completed',
            'PAYMENT_FAILED': 'failed',
            'PAYMENT_EXPIRED': 'cancelled',
            'PAYMENT_CANCELLED': 'cancelled'
        }
        
        new_status = status_mapping.get(status, 'pending')
        
        # Update donation status
        donation.update_status(
            status=new_status,
            paymaya_transaction_id=payment_id,
            paymaya_checkout_id=checkout_id
        )
        
        return jsonify({
            'success': True,
            'message': 'Webhook processed successfully'
        }), 200
        
    except Exception as e:
        print(f"Error processing webhook: {str(e)}")
        traceback.print_exc()
        return jsonify({
            'success': False,
            'error': 'Error processing webhook'
        }), 500


@donations_bp.route('/donations/<donation_id>/verify', methods=['GET'])
def verify_payment(donation_id):
    """
    Verify payment status
    Called from success/failure redirect pages
    For sandbox: We trust the redirect and mark as completed
    For production: Should verify with PayMaya webhook or API
    """
    try:
        donation = Donation.get_by_id(donation_id)
        if not donation:
            return jsonify({'success': False, 'error': 'Donation not found'}), 404
        
        # For sandbox/testing: Mark as completed since PayMaya redirected to success page
        # In production, you should verify via webhook or PayMaya API
        if donation.status == 'pending':
            donation.update_status(status='completed')
        
        return jsonify({
            'success': True,
            'donation': donation.to_dict(),
            'message': 'Payment verified'
        }), 200
        
    except Exception as e:
        print(f"Error verifying payment: {str(e)}")
        traceback.print_exc()
        return jsonify({
            'success': False,
            'error': 'Error verifying payment'
        }), 500


@donations_bp.route('/donations/<donation_id>/verify-paymaya', methods=['GET'])
def verify_payment_with_paymaya(donation_id):
    """
    Verify payment status with PayMaya API (alternative method)
    """
    try:
        print(f"Verifying payment with PayMaya for donation: {donation_id}")
        donation = Donation.get_by_id(donation_id)
        if not donation:
            return jsonify({'success': False, 'error': 'Donation not found'}), 404
        
        if not donation.paymaya_checkout_id:
            return jsonify({'success': False, 'error': 'No checkout ID found'}), 400
        
        # Get checkout status from PayMaya
        status_result = PayMayaService.get_checkout_status(donation.paymaya_checkout_id)
        print(f"PayMaya API response: {status_result}")
        
        if not status_result.get('success'):
            return jsonify({
                'success': False,
                'error': 'Failed to verify payment status'
            }), 500
        
        checkout_data = status_result['data']
        status = checkout_data.get('status')
        
        # Map status and update donation
        status_mapping = {
            'PAYMENT_SUCCESS': 'completed',
            'PAYMENT_FAILED': 'failed',
            'PAYMENT_EXPIRED': 'cancelled',
            'PAYMENT_CANCELLED': 'cancelled'
        }
        
        new_status = status_mapping.get(status, 'pending')
        
        donation.update_status(
            status=new_status,
            paymaya_transaction_id=checkout_data.get('paymentId'),
            paymaya_checkout_id=checkout_data.get('id')
        )
        
        return jsonify({
            'success': True,
            'donation': donation.to_dict(),
            'payment_status': status
        }), 200
        
    except Exception as e:
        print(f"Error verifying payment: {str(e)}")
        traceback.print_exc()
        return jsonify({
            'success': False,
            'error': 'Error verifying payment'
        }), 500


@donations_bp.route('/donations/<fundraiser_id>', methods=['GET'])
def get_donations(fundraiser_id):
    """Get all donations for a specific fundraiser"""
    try:
        include_anonymous = request.args.get('include_anonymous', 'false').lower() == 'true'
        
        donations = Donation.get_by_fundraiser(fundraiser_id, include_anonymous)
        
        donations_list = []
        for donation in donations:
            donation_info = {
                'donation_id': donation['donation_id'],
                'amount': float(donation['amount']) if not donation['hide_amount'] else None,
                'message': donation['message'],
                'created_at': donation['created_at'].isoformat() if donation['created_at'] else None,
                'is_anonymous': donation['is_anonymous']
            }
            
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
