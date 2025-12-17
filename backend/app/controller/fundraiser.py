from flask import jsonify, request
from app.models.fundraiser import Fundraiser  # <-- Import your model
from flask import jsonify, request, current_app, send_from_directory
from flask_jwt_extended import jwt_required, get_jwt_identity, get_jwt
from app.models.fundraiser import Fundraiser  # <-- Import fundraisers
from app.models.fundraiser_images import FundraiserImage  # <-- Import Image model for fundraiser albums
from app.models.model import User  # <-- Import User model to check verification
from app.utils.file_handler import handle_file_upload, handle_multiple_files, delete_file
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
        # Auto-complete any fundraisers that have met their goals or passed deadline
        Fundraiser.auto_complete_fundraisers()
        
        status = request.args.get('status')
        approval = request.args.get('approval')

        # Fetch Fundraiser based on User ID (with Admin)
        user_id = get_jwt_identity()
        user = User.get_specific_userID(user_id)

        # Only show approved fundraisers for non-admin users
        # Admin can see all fundraisers
        if user and user.is_admin:
            # Admin sees all fundraisers
            if status and approval:
                fundraisers = Fundraiser.find_by_status(status, approval)
            elif status:
                fundraisers = Fundraiser.find_by_status(status)
            else:
                fundraisers = Fundraiser.find_all()
        else:
            # Non-admin users only see approved fundraisers
            if status and approval:
                fundraisers = Fundraiser.find_by_status(status, approval)
            elif status:
                fundraisers = Fundraiser.find_by_status(status, 'approved')
            else:
                fundraisers = Fundraiser.find_by_status(None, 'approved')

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
        print("ERROR in get_fundraisers:", e)
        traceback.print_exc()
        return jsonify({'error': str(e), 'status': 'error'}), 500


@fundraisers_bp.route('/my-fundraisers', methods=['GET'])
@jwt_required()
def get_my_fundraisers():
    """Get all fundraisers created by the current user (regardless of approval status)"""
    try:
        # Auto-complete any fundraisers that have met their goals or passed deadline
        Fundraiser.auto_complete_fundraisers()
        
        user_id = get_jwt_identity()
        
        # Get all fundraisers for this user (no approval filter)
        fundraisers = Fundraiser.find_by_organizer(user_id)
        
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
        print("ERROR in get_my_fundraisers:", e)
        traceback.print_exc()
        return jsonify({'error': str(e), 'status': 'error'}), 500


@fundraisers_bp.route('/fundraisers/<fundraiser_id>', methods=['GET'])
def get_fundraiser(fundraiser_id):
    """Get a specific fundraiser by ID with its images"""
    try:
        fundraiser = Fundraiser.find_by_id(fundraiser_id)
        if not fundraiser:
            return jsonify({'error': 'Fundraiser not found', 'status': 'error'}), 404
        
        # Check and auto-complete if goal is reached or deadline passed
        fundraiser.check_and_complete()
        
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

@fundraisers_bp.route('/fundraisers/<fundraiser_id>/donations', methods=['GET'])
def get_fundraiser_donations(fundraiser_id):
    """Get all donations for a specific fundraiser"""
    try:
        donations = Fundraiser.get_donations(fundraiser_id)
        return jsonify({'donations': donations, 'status': 'success'}), 200
    except Exception as e:
        print(f"ERROR in get_fundraiser_donations:")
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
            organizer_first_name=user.first_name,
            organizer_last_name=user.last_name,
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


# Add images to a fundraiser
@fundraisers_bp.route('/fundraisers/<fundraiser_id>/images', methods=['POST'])
@jwt_required()
def add_fundraiser_images(fundraiser_id):
    """Add images to a fundraiser's album"""
    print("=== ADD FUNDRAISER IMAGES ENDPOINT CALLED ===")
    print(f"Fundraiser ID: {fundraiser_id}")
    print(f"Request Method: {request.method}")
    print(f"Request Headers: {dict(request.headers)}")
    print(f"Request Cookies: {request.cookies}")
    
    try:
        # Get current user
        current_user_id = get_jwt_identity()
        print(f"Current User ID from JWT: {current_user_id}")
        
        # Verify fundraiser exists
        fundraiser = Fundraiser.find_by_id(fundraiser_id)
        if not fundraiser:
            print(f"Fundraiser {fundraiser_id} not found")
            return jsonify({'error': 'Fundraiser not found', 'status': 'error'}), 404
        
        print(f"Fundraiser found. Organizer ID: {fundraiser.organizer_id}")
        
        # Verify user owns this fundraiser
        if fundraiser.organizer_id != current_user_id:
            print(f"Authorization failed: {fundraiser.organizer_id} != {current_user_id}")
            return jsonify({'error': 'Unauthorized: You do not own this fundraiser', 'status': 'error'}), 403
        
        print("Authorization successful")
        
        # Get uploaded files
        if 'images' not in request.files:
            print("No 'images' field in request.files")
            return jsonify({'error': 'No images provided', 'status': 'error'}), 400
        
        image_files = request.files.getlist('images')
        print(f"Number of images received: {len(image_files)}")
        
        if not image_files:
            print("Image files list is empty")
            return jsonify({'error': 'No images provided', 'status': 'error'}), 400
        
        # Upload images
        use_cloudinary = current_app.config.get('USE_CLOUDINARY', False)
        uploaded_images = []
        
        for idx, image_file in enumerate(image_files):
            result, error = handle_file_upload(image_file, use_cloudinary, folder="fundraiser_albums")
            
            if error:
                print(f"Failed to upload image {idx + 1}: {error}")
                continue
            
            # Prepare data for database
            image_data = {
                'filename': result['filename'],
                'file_path': result['file_path'],
                'original_filename': image_file.filename,
                'file_size': result.get('file_size'),
                'mime_type': image_file.content_type,
                'display_order': idx
            }
            
            uploaded_images.append(image_data)
        
        # Save to database
        if uploaded_images:
            saved_images = FundraiserImage.create_multiple(
                fundraiser_id=fundraiser_id,
                image_data=uploaded_images
            )
            
            return jsonify({
                'images': [img.to_dict() for img in saved_images],
                'count': len(saved_images),
                'message': f'{len(saved_images)} image(s) uploaded successfully',
                'status': 'success'
            }), 201
        else:
            return jsonify({
                'error': 'Failed to upload any images',
                'status': 'error'
            }), 400
            
    except Exception as e:
        print(f"ERROR in add_fundraiser_images:")
        print(f"Error: {e}")
        traceback.print_exc()
        return jsonify({'error': str(e), 'status': 'error'}), 500


# Delete a fundraiser image
@fundraisers_bp.route('/fundraiser-images/<image_id>', methods=['DELETE'])
@jwt_required()
def delete_fundraiser_image(image_id):
    """Delete a specific fundraiser image"""
    print("=== DELETE FUNDRAISER IMAGE ENDPOINT CALLED ===")
    print(f"Image ID: {image_id}")
    print(f"Request Method: {request.method}")
    print(f"Request Headers: {dict(request.headers)}")
    print(f"Request Cookies: {request.cookies}")
    
    try:
        # Get current user
        current_user_id = get_jwt_identity()
        print(f"Current User ID from JWT: {current_user_id}")
        
        # Find the image
        image = FundraiserImage.find_by_id(image_id)
        if not image:
            print(f"Image {image_id} not found")
            return jsonify({'error': 'Image not found', 'status': 'error'}), 404
        
        print(f"Image found. Fundraiser ID: {image.fundraiser_id}")
        
        # Verify user owns the fundraiser that this image belongs to
        fundraiser = Fundraiser.find_by_id(image.fundraiser_id)
        if not fundraiser:
            print(f"Fundraiser {image.fundraiser_id} not found")
            return jsonify({'error': 'Fundraiser not found', 'status': 'error'}), 404
        
        print(f"Fundraiser found. Organizer ID: {fundraiser.organizer_id}")
        
        if fundraiser.organizer_id != current_user_id:
            print(f"Authorization failed: {fundraiser.organizer_id} != {current_user_id}")
            return jsonify({'error': 'Unauthorized: You do not own this fundraiser', 'status': 'error'}), 403
        
        print("Authorization successful")
        
        # Delete the image
        if image.delete():
            print("Image deleted successfully")
            return jsonify({
                'message': 'Image deleted successfully',
                'status': 'success'
            }), 200
        else:
            print("Image delete operation returned False")
            return jsonify({
                'error': 'Failed to delete image',
                'status': 'error'
            }), 400
            
    except Exception as e:
        print(f"ERROR in delete_fundraiser_image:")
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
        # Make sure at least one goal is set to satisfy the one_goal constraint
        if data.get('goal_money') is not None and data.get('goal_date') is not None:
            return jsonify({'error': 'Cannot set both goal_money and goal_date'}), 400

        # Only update goal fields if explicitly provided in the request
        if 'goal_money' in data:
            if data['goal_money'] is not None:
                fundraiser.goal_money = float(data['goal_money'])
                fundraiser.goal_date = None  # Clear goal_date when setting goal_money
                updated = True
            elif fundraiser.goal_date is None:
                # If trying to set goal_money to null, ensure goal_date has a value
                return jsonify({'error': 'Cannot clear goal_money without setting goal_date'}), 400
        
        if 'goal_date' in data:
            if data['goal_date'] is not None:
                fundraiser.goal_date = data['goal_date']
                fundraiser.goal_money = None  # Clear goal_money when setting goal_date
                updated = True
            elif fundraiser.goal_money is None:
                # If trying to set goal_date to null, ensure goal_money has a value
                return jsonify({'error': 'Cannot clear goal_date without setting goal_money'}), 400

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

        # Save changes to database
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
    """Return fundraisers for public view - approved only for non-admins, all for admins"""
    try:
        # Check if user is authenticated and is an admin
        is_admin = False
        try:
            # Try to get JWT identity (will fail if no token)
            from flask_jwt_extended import verify_jwt_in_request, get_jwt_identity
            verify_jwt_in_request(optional=True)  # Don't throw error if no token
            user_id = get_jwt_identity()
            
            if user_id:
                user = User.get_specific_userID(user_id)
                if user and user.admin:
                    is_admin = True
        except:
            # No valid JWT token - user is not authenticated
            pass
        
        status = request.args.get('status')
        approval = request.args.get('approval')

        # If not admin, force approval to 'approved'
        if not is_admin:
            approval = 'approved'
        
        if status and approval:
            fundraisers = Fundraiser.find_by_status(status, approval)
        elif status:
            fundraisers = Fundraiser.find_by_status(status)
        elif approval:
            # Get both active and completed fundraisers that match approval status
            active_fundraisers = Fundraiser.find_by_status('active', approval)
            completed_fundraisers = Fundraiser.find_by_status('completed', approval)
            fundraisers = active_fundraisers + completed_fundraisers
            print(f"DEBUG: Found {len(active_fundraisers)} active and {len(completed_fundraisers)} completed fundraisers")
            for f in completed_fundraisers[:3]:
                print(f"  Completed: {f.title} - Status: {f.fundraiser_status}")
        else:
            if is_admin:
                fundraisers = Fundraiser.find_all()
            else:
                # This should rarely be hit now
                fundraisers = []

        return jsonify({
            'fundraisers': [f.to_dict() for f in fundraisers],
            'count': len(fundraisers),
            'status': 'success'
        }), 200
    except Exception as e:
        print("ERROR in get_public_fundraisers:", e)
        traceback.print_exc()
        return jsonify({'error': str(e), 'status': 'error'}), 500


@fundraisers_bp.route('/fundraisers/<fundraiser_id>/icon', methods=['POST'])
@jwt_required()
def upload_fundraiser_icon(fundraiser_id):
    """Upload or update a fundraiser's profile icon"""
    try:
        current_user_id = get_jwt_identity()
        fundraiser = Fundraiser.find_by_id(fundraiser_id)

        if not fundraiser:
            return jsonify({'error': 'Fundraiser not found', 'status': 'error'}), 404

        if fundraiser.organizer_id != current_user_id:
            return jsonify({'error': 'Unauthorized', 'status': 'error'}), 403

        if 'icon' not in request.files:
            return jsonify({'error': 'No icon file provided', 'status': 'error'}), 400

        icon_file = request.files['icon']
        use_cloudinary = current_app.config.get('USE_CLOUDINARY', False)
        
        # Delete old icon if it exists
        if fundraiser.image:
            try:
                # This assumes the file_handler can delete files from local or Cloudinary
                delete_file(fundraiser.image, use_cloudinary)
            except Exception as e:
                # Log the error but don't block the upload
                print(f"Warning: Could not delete old icon '{fundraiser.image}': {e}")


        icon_info, error = handle_file_upload(icon_file, use_cloudinary, folder="fundraiser_icons")

        if error:
            return jsonify({'error': f'Icon upload failed: {error}', 'status': 'error'}), 400

        # Update fundraiser's image path
        fundraiser.image = icon_info['file_path']
        fundraiser.update()

        return jsonify({
            'message': 'Icon updated successfully',
            'image_url': icon_info['file_path'],
            'status': 'success'
        }), 200

    except Exception as e:
        print(f"ERROR in upload_fundraiser_icon: {e}")
        traceback.print_exc()
        return jsonify({'error': str(e), 'status': 'error'}), 500
