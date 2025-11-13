from flask import jsonify, request
from app.models.fundraiser import Fundraiser  # <-- Import your model
from flask import jsonify, request, current_app, send_from_directory
from flask_jwt_extended import jwt_required, get_jwt_identity, get_jwt
from app.models.fundraiser import Fundraiser  # <-- Import fundraisers
from app.models.fundraiser_images import FundraiserImage  # <-- Import Image model for fundraiser albums
from app.models.model import User  # <-- Import User model to check verification
from app.utils.file_handler import handle_file_upload, handle_multiple_files
from . import fundraisers_bp
import traceback
import os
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
        

        # Add album images to each fundraiser
        fundraisers_with_images = []
        for f in fundraisers:
            fundraiser_dict = f.to_dict()
            # Get album images for this fundraiser
            album_images = FundraiserImage.find_by_fundraiser(f.fundraiser_id)
            fundraiser_dict['album_images'] = [img.to_dict() for img in album_images]
            fundraisers_with_images.append(fundraiser_dict)

        # Add album images to each fundraiser
        fundraisers_with_images = []
        for f in fundraisers:
            fundraiser_dict = f.to_dict()
            # Get album images for this fundraiser
            album_images = FundraiserImage.find_by_fundraiser(f.fundraiser_id)
            fundraiser_dict['album_images'] = [img.to_dict() for img in album_images]
            fundraisers_with_images.append(fundraiser_dict)

        return jsonify({
            'fundraisers': fundraisers_with_images,
            'count': len(fundraisers_with_images),
            'status': 'success'
        }), 200
    except Exception as e:
        print("ERROR in     get_fundraisers:", e)
        traceback.print_exc()
        return jsonify({'error': str(e), 'status': 'error'}), 500


@fundraisers_bp.route('/fundraisers/<fundraiser_id>', methods=['GET'])
def get_fundraiser(fundraiser_id):
    """Get a specific fundraiser by ID with its images"""
    try:
        fundraiser = Fundraiser.find_by_id(fundraiser_id)
        if not fundraiser:
            return jsonify({'error': 'Fundraiser not found', 'status': 'error'}), 404
        
        # Get album images
        album_images = FundraiserImage.find_by_fundraiser(fundraiser_id)
        
        response_data = fundraiser.to_dict()
        response_data['album_images'] = [img.to_dict() for img in album_images]
        
        return jsonify({'fundraiser': response_data, 'status': 'success'}), 200
    except Exception as e:
        print(f"ERROR in get_fundraiser:")
        print(f"Error: {e}")
        traceback.print_exc()
        return jsonify({'error': str(e), 'status': 'error'}), 500

# Updated to handle file uploads from the multi-step form
# Requires authentication and verified account
@fundraisers_bp.route('/fundraisers', methods=['POST'])
@jwt_required()  # Require valid JWT token
def create_fundraiser():
    """Create a new fundraiser with file uploads (authenticated users only)"""
    try:
        # Get current user from JWT token
        current_user_id = get_jwt_identity()
        
        # Check if user exists and is verified
        user = User.get_specific_userID(current_user_id)
        if not user:
            return jsonify({
                'error': 'User not found',
                'status': 'error'
            }), 404
        
        if not user.verified:
            return jsonify({
                'error': 'Account not verified',
                'message': "Sorry, your account isn't verified yet. Please wait for an account verification email before creating a fundraiser.",
                'verified': False,
                'status': 'error'
            }), 403  # 403 Forbidden
        
        # Get form data (not JSON since we're uploading files)
        form_data = request.form
        files = request.files

        print("Received form data:", dict(form_data))
        print("Received files:", list(files.keys()))

        # Validate required fields
        required_fields = ['firstName', 'lastName', 'email', 'fundraiserTitle', 'fundraiserType']
        missing_fields = [field for field in required_fields if not form_data.get(field)]
        
        if missing_fields:
            return jsonify({
                'error': f'Missing required fields: {", ".join(missing_fields)}',
                'status': 'error'
            }), 400

        # Validate fundraiser type specific fields
        fundraiser_type = form_data.get('fundraiserType')
        if fundraiser_type == 'goal':
            if not form_data.get('targetAmount'):
                return jsonify({
                    'error': 'Target amount is required for goal-based fundraisers',
                    'status': 'error'
                }), 400
        elif fundraiser_type == 'duration':
            if not form_data.get('targetDate'):
                return jsonify({
                    'error': 'Target date is required for duration-based fundraisers',
                    'status': 'error'
                }), 400

        # Handle fundraiser icon upload
        icon_url = None
        if 'fundraiserIcon' in files:
            icon_file = files['fundraiserIcon']
            use_cloudinary = current_app.config.get('USE_CLOUDINARY', False)
            icon_info, error = handle_file_upload(icon_file, use_cloudinary, folder="fundraiser_icons")
            
            if error:
                return jsonify({
                    'error': f'Icon upload failed: {error}',
                    'status': 'error'
                }), 400
            
            icon_url = icon_info['file_path']  # Get the file path/URL

        # Handle image album uploads
        album_image_data = []
        if 'imageAlbum' in files:
            image_files = request.files.getlist('imageAlbum')
            use_cloudinary = current_app.config.get('USE_CLOUDINARY', False)
            
            for idx, image_file in enumerate(image_files):
                result, error = handle_file_upload(image_file, use_cloudinary, folder="fundraiser_albums")
                
                if error:
                    return jsonify({
                        'error': f'Image {idx + 1} failed to upload: {error}',
                        'status': 'error'
                    }), 400
                
                # Prepare data for database (with metadata)
                album_image_data.append({
                    'filename': result['filename'],
                    'file_path': result['file_path'],
                    'original_filename': image_file.filename,
                    'file_size': result.get('file_size'),
                    'mime_type': image_file.content_type,
                    'display_order': idx
                })

        # Prepare data for database
        goal_money = float(form_data.get('targetAmount')) if fundraiser_type == 'goal' else None
        goal_date = form_data.get('targetDate') if fundraiser_type == 'duration' else None
        
        # Get organizer_id from authenticated user (JWT token)
        organizer_id = current_user_id  # Already extracted at the beginning

        # Create fundraiser linked to the logged-in user
        fundraiser = Fundraiser.create(
            title=form_data.get('fundraiserTitle'),
            organizer_id=organizer_id,
            goal_money=goal_money,
            goal_date=goal_date,
            description=form_data.get('description'),
            image=icon_url  # Store main icon URL/path
        )

        # Store image album in fundraiser_images table
        album_images = []
        if album_image_data:
            album_images = FundraiserImage.create_multiple(
                fundraiser_id=fundraiser.fundraiser_id,
                image_data=album_image_data
            )
        
        return jsonify({
            'fundraiser': fundraiser.to_dict(),
            'icon_url': icon_url,
            'album_images': [img.to_dict() for img in album_images],
            'album_count': len(album_images),
            'message': 'Fundraiser created successfully',
            'status': 'success'
        }), 201

    except Exception as e:
        print(f"ERROR in create_fundraiser:")
        print(f"Error: {e}")
        traceback.print_exc()
        return jsonify({'error': str(e), 'status': 'error'}), 500


# Route to serve uploaded files (for local storage)
@fundraisers_bp.route('/uploads/<path:filename>', methods=['GET'])
def serve_uploaded_file(filename):
    """Serve uploaded files from the uploads folder"""
    try:
        upload_folder = current_app.config.get('UPLOAD_FOLDER')
        return send_from_directory(upload_folder, filename)
    except Exception as e:
        return jsonify({'error': 'File not found', 'status': 'error'}), 404


# Get images for a specific fundraiser
@fundraisers_bp.route('/fundraisers/<fundraiser_id>/images', methods=['GET'])
def get_fundraiser_images(fundraiser_id):
    """Get all images for a specific fundraiser"""
    try:
        images = FundraiserImage.find_by_fundraiser(fundraiser_id)
        
        return jsonify({
            'images': [img.to_dict() for img in images],
            'count': len(images),
            'status': 'success'
        }), 200
    except Exception as e:
        print(f"ERROR in get_fundraiser_images:")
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
