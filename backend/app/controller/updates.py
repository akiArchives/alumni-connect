from flask import jsonify, request, current_app
from app.models.updates import Update
from app.models.update_images import UpdateImage
from app.models.model import User
from app.utils.file_handler import handle_file_upload
from . import updates_bp
import traceback


@updates_bp.route('/updates', methods=['GET'])
def get_all_updates():
    """Get all updates across all fundraisers - only from approved fundraisers for non-admins"""
    try:
        # Check if user is authenticated and is an admin
        is_admin = False
        try:
            from flask_jwt_extended import verify_jwt_in_request, get_jwt_identity
            verify_jwt_in_request(optional=True)
            user_id = get_jwt_identity()
            
            if user_id:
                user = User.get_specific_userID(user_id)
                if user and user.admin:
                    is_admin = True
                    print(f"User {user_id} is an admin")
                else:
                    print(f"User {user_id} is NOT an admin")
            else:
                print("No user authenticated (guest)")
        except Exception as e:
            print(f"JWT verification error (likely guest): {e}")
            pass
        
        # If not admin, only get updates from approved fundraisers
        only_approved = not is_admin
        print(f"Fetching updates with only_approved={only_approved}")
        updates = Update.get_all(only_approved=only_approved)
        print(f"Found {len(updates)} updates")
        
        # Include images for each update
        updates_with_images = []
        for update in updates:
            update_dict = update.to_dict()
            images = UpdateImage.get_by_update(update.update_id)
            update_dict['images'] = [img.to_dict() for img in images]
            updates_with_images.append(update_dict)
        
        return jsonify({
            'updates': updates_with_images,
            'count': len(updates),
            'status': 'success'
        }), 200
    except Exception as e:
        print("ERROR in get_all_updates:", e)
        traceback.print_exc()
        return jsonify({'error': str(e), 'status': 'error'}), 500


@updates_bp.route('/fundraisers/<fundraiser_id>/updates', methods=['GET'])
def get_fundraiser_updates(fundraiser_id):
    """Get all updates for a specific fundraiser - only if approved for non-admins"""
    try:
        # Check if user is authenticated and is an admin
        is_admin = False
        try:
            from flask_jwt_extended import verify_jwt_in_request, get_jwt_identity
            verify_jwt_in_request(optional=True)
            user_id = get_jwt_identity()
            
            if user_id:
                user = User.get_specific_userID(user_id)
                if user and user.admin:
                    is_admin = True
        except:
            pass
        
        # If not admin, only get updates from approved fundraisers
        only_approved = not is_admin
        updates = Update.get_by_fundraiser(fundraiser_id, only_approved=only_approved)
        
        # Include images for each update
        updates_with_images = []
        for update in updates:
            update_dict = update.to_dict()
            images = UpdateImage.get_by_update(update.update_id)
            update_dict['images'] = [img.to_dict() for img in images]
            updates_with_images.append(update_dict)
        
        return jsonify({
            'updates': updates_with_images,
            'fundraiser_id': fundraiser_id,
            'count': len(updates),
            'status': 'success'
        }), 200
    except Exception as e:
        print(f"ERROR in get_fundraiser_updates for {fundraiser_id}:", e)
        traceback.print_exc()
        return jsonify({'error': str(e), 'status': 'error'}), 500


@updates_bp.route('/updates/<update_id>', methods=['GET'])
def get_update(update_id):
    """Get a specific update by ID with its images"""
    try:
        update = Update.get_by_id(update_id)
        if not update:
            return jsonify({'error': 'Update not found', 'status': 'error'}), 404
        
        # Get associated images
        images = UpdateImage.get_by_update(update_id)
        
        response = update.to_dict()
        response['images'] = [img.to_dict() for img in images]
        
        return jsonify({'update': response, 'status': 'success'}), 200
    except Exception as e:
        print(f"ERROR in get_update for {update_id}:", e)
        traceback.print_exc()
        return jsonify({'error': str(e), 'status': 'error'}), 500


@updates_bp.route('/fundraisers/<fundraiser_id>/updates', methods=['POST'])
def create_update(fundraiser_id):
    """Create a new update for a fundraiser"""
    try:
        data = request.get_json()
        
        if not data:
            return jsonify({'error': 'No data provided', 'status': 'error'}), 400
        
        title = data.get('title')
        content = data.get('content')
        
        if not title or not content:
            return jsonify({'error': 'Title and content are required', 'status': 'error'}), 400
        
        update = Update.create(
            fundraiser_id=fundraiser_id,
            title=title,
            content=content
        )
        
        if update:
            return jsonify({
                'update': update.to_dict(),
                'status': 'success',
                'message': 'Update created successfully'
            }), 201
        else:
            return jsonify({'error': 'Failed to create update', 'status': 'error'}), 500
            
    except Exception as e:
        print(f"ERROR in create_update for fundraiser {fundraiser_id}:", e)
        traceback.print_exc()
        return jsonify({'error': str(e), 'status': 'error'}), 500


@updates_bp.route('/updates/<update_id>', methods=['PUT', 'PATCH'])
def update_update(update_id):
    """Update an existing update"""
    try:
        update = Update.get_by_id(update_id)
        if not update:
            return jsonify({'error': 'Update not found', 'status': 'error'}), 404
        
        data = request.get_json()
        if not data:
            return jsonify({'error': 'No data provided', 'status': 'error'}), 400
        
        title = data.get('title')
        content = data.get('content')
        
        success = update.update(title=title, content=content)
        
        if success:
            return jsonify({
                'update': update.to_dict(),
                'status': 'success',
                'message': 'Update updated successfully'
            }), 200
        else:
            return jsonify({'error': 'Failed to update', 'status': 'error'}), 500
            
    except Exception as e:
        print(f"ERROR in update_update for {update_id}:", e)
        traceback.print_exc()
        return jsonify({'error': str(e), 'status': 'error'}), 500


@updates_bp.route('/updates/<update_id>', methods=['DELETE'])
def delete_update(update_id):
    """Delete an update"""
    try:
        success = Update.delete(update_id)
        
        if success:
            return jsonify({
                'status': 'success',
                'message': 'Update deleted successfully'
            }), 200
        else:
            return jsonify({'error': 'Update not found', 'status': 'error'}), 404
            
    except Exception as e:
        print(f"ERROR in delete_update for {update_id}:", e)
        traceback.print_exc()
        return jsonify({'error': str(e), 'status': 'error'}), 500


# ============= UPDATE IMAGES ROUTES =============

@updates_bp.route('/updates/<update_id>/images', methods=['GET'])
def get_update_images(update_id):
    """Get all images for a specific update"""
    try:
        images = UpdateImage.get_by_update(update_id)
        return jsonify({
            'images': [img.to_dict() for img in images],
            'update_id': update_id,
            'count': len(images),
            'status': 'success'
        }), 200
    except Exception as e:
        print(f"ERROR in get_update_images for {update_id}:", e)
        traceback.print_exc()
        return jsonify({'error': str(e), 'status': 'error'}), 500


@updates_bp.route('/updates/<update_id>/images', methods=['POST'])
def add_update_image(update_id):
    """Add new images to an update via file upload"""
    try:
        # First verify the update exists
        update = Update.get_by_id(update_id)
        if not update:
            return jsonify({'error': 'Update not found', 'status': 'error'}), 404
        
        # Check if files were uploaded
        if 'images' not in request.files:
            return jsonify({'error': 'No images provided', 'status': 'error'}), 400
        
        image_files = request.files.getlist('images')
        if not image_files or all(f.filename == '' for f in image_files):
            return jsonify({'error': 'No images selected', 'status': 'error'}), 400
        
        use_cloudinary = current_app.config.get('USE_CLOUDINARY', False)
        uploaded_images = []
        
        for idx, image_file in enumerate(image_files):
            if image_file.filename == '':
                continue
                
            # Upload the file
            result, error = handle_file_upload(image_file, use_cloudinary, folder="update_albums")
            
            if error:
                print(f"Error uploading image {idx + 1}: {error}")
                continue
            
            # Create database record
            image = UpdateImage.create(
                update_id=update_id,
                filename=result['filename'],
                file_path=result['file_path'],
                original_filename=image_file.filename,
                file_size=result.get('file_size'),
                mime_type=image_file.content_type,
                display_order=idx
            )
            
            if image:
                uploaded_images.append(image.to_dict())
        
        if uploaded_images:
            return jsonify({
                'images': uploaded_images,
                'count': len(uploaded_images),
                'status': 'success',
                'message': f'{len(uploaded_images)} image(s) uploaded successfully'
            }), 201
        else:
            return jsonify({'error': 'Failed to upload any images', 'status': 'error'}), 500
            
    except Exception as e:
        print(f"ERROR in add_update_image for update {update_id}:", e)
        traceback.print_exc()
        return jsonify({'error': str(e), 'status': 'error'}), 500


@updates_bp.route('/images/<image_id>', methods=['DELETE'])
def delete_update_image(image_id):
    """Delete an update image"""
    try:
        success = UpdateImage.delete(image_id)
        
        if success:
            return jsonify({
                'status': 'success',
                'message': 'Image deleted successfully'
            }), 200
        else:
            return jsonify({'error': 'Image not found', 'status': 'error'}), 404
            
    except Exception as e:
        print(f"ERROR in delete_update_image for {image_id}:", e)
        traceback.print_exc()
        return jsonify({'error': str(e), 'status': 'error'}), 500
