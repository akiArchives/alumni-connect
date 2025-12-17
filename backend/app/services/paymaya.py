"""
PayMaya Payment Gateway Integration
Handles checkout creation and webhook processing
"""
import requests
import base64
import uuid
from flask import current_app
from typing import Dict, Optional

class PayMayaService:
    """Service for PayMaya API integration"""
    
    @staticmethod
    def _get_auth_header() -> str:
        """Generate Basic Auth header using Public Key"""
        public_key = current_app.config['PAYMAYA_PUBLIC_KEY']
        # Base64 encode the public key with trailing colon
        auth_string = base64.b64encode(f"{public_key}:".encode()).decode()
        return f"Basic {auth_string}"
    
    @staticmethod
    def _get_api_url() -> str:
        """Get the appropriate API URL (sandbox or production)"""
        return current_app.config['PAYMAYA_API_URL']
    
    @staticmethod
    def create_checkout(
        donation_id: str,
        amount: float,
        donor_name: str,
        donor_email: str,
        fundraiser_title: str,
        success_url: str,
        failure_url: str,
        cancel_url: str,
        reference_number: str = None
    ) -> Dict:
        """
        Create a PayMaya checkout session
        
        Args:
            donation_id: Unique donation ID
            amount: Donation amount in PHP
            donor_name: Donor's full name
            donor_email: Donor's email
            fundraiser_title: Title of the fundraiser
            success_url: URL to redirect on successful payment
            failure_url: URL to redirect on failed payment
            cancel_url: URL to redirect on cancelled payment
            
        Returns:
            dict: Response from PayMaya API containing checkout details
        """
        api_url = PayMayaService._get_api_url()
        auth_header = PayMayaService._get_auth_header()
        
        # Prepare checkout payload
        payload = {
            "totalAmount": {
                "value": amount,
                "currency": "PHP"
            },
            "buyer": {
                "firstName": donor_name.split()[0],
                "lastName": donor_name.split()[-1] if len(donor_name.split()) > 1 else "",
                "contact": {
                    "email": donor_email
                }
            },
            "items": [
                {
                    "name": f"Donation to {fundraiser_title}",
                    "quantity": 1,
                    "code": donation_id,
                    "description": f"Donation for {fundraiser_title}",
                    "amount": {
                        "value": amount,
                        "currency": "PHP"
                    },
                    "totalAmount": {
                        "value": amount,
                        "currency": "PHP"
                    }
                }
            ],
            "redirectUrl": {
                "success": success_url,
                "failure": failure_url,
                "cancel": cancel_url
            },
            "requestReferenceNumber": reference_number or str(uuid.uuid4()),
            "metadata": {
                "donation_id": donation_id
            }
        }
        
        # Make API request
        headers = {
            "accept": "application/json",
            "Content-Type": "application/json",
            "Authorization": auth_header
        }
        
        try:
            response = requests.post(
                f"{api_url}/checkout/v1/checkouts",
                json=payload,
                headers=headers,
                timeout=30
            )
            response.raise_for_status()
            return {
                'success': True,
                'data': response.json()
            }
        except requests.exceptions.RequestException as e:
            error_details = None
            if hasattr(e, 'response') and e.response is not None:
                try:
                    error_details = e.response.json()
                except:
                    error_details = {'text': e.response.text, 'status_code': e.response.status_code}
            return {
                'success': False,
                'error': str(e),
                'details': error_details
            }
    
    @staticmethod
    def get_checkout_status(checkout_id: str) -> Dict:
        """
        Get the status of a checkout
        
        Args:
            checkout_id: PayMaya checkout ID
            
        Returns:
            dict: Checkout status information
        """
        api_url = PayMayaService._get_api_url()
        auth_header = PayMayaService._get_auth_header()
        
        headers = {
            "Authorization": auth_header
        }
        
        try:
            response = requests.get(
                f"{api_url}/checkout/v1/checkouts/{checkout_id}",
                headers=headers,
                timeout=30
            )
            response.raise_for_status()
            return {
                'success': True,
                'data': response.json()
            }
        except requests.exceptions.RequestException as e:
            error_details = None
            if hasattr(e, 'response') and e.response is not None:
                try:
                    error_details = e.response.json()
                except:
                    error_details = {'text': e.response.text, 'status_code': e.response.status_code}
            return {
                'success': False,
                'error': str(e),
                'details': error_details
            }
    
    @staticmethod
    def verify_webhook_signature(payload: str, signature: str) -> bool:
        """
        Verify webhook signature (if PayMaya provides one)
        
        Args:
            payload: Raw webhook payload
            signature: Signature from webhook header
            
        Returns:
            bool: True if signature is valid
        """
        # Note: Check PayMaya documentation for webhook signature verification
        # This is a placeholder implementation
        return True
