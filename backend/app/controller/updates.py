from flask import jsonify, request, current_app
from flask_jwt_extended import jwt_required, get_jwt_identity
from app.models.updates import Update
from app.models.update_images import UpdateImage
from app.utils.file_handler import handle_file_upload
from . import updates_bp
import traceback


@updates_bp.route('/updates', methods=['GET'])
def get_all_updates():
    """Get all updates across all fundraisers with their images"""
    try:
        updates = Update.get_all()
        
        # Fetch images for each update
        updates_with_images = []
        for update in updates:
            update_dict = update.to_dict()
            # Get images for this update
            images = UpdateImage.get_by_update(update.update_id)
            update_dict['images'] = [img.to_dict() for img in images]
            updates_with_images.append(update_dict)
        
        return jsonify({
            'updates': updates_with_images,
            'count': len(updates_with_images),
            'status': 'success'
        }), 200
    except Exception as e:
        print("ERROR in get_all_updates:", e)
        traceback.print_exc()
        return jsonify({'error': str(e), 'status': 'error'}), 500


@updates_bp.route('/fundraisers/<fundraiser_id>/updates', methods=['GET'])
def get_fundraiser_updates(fundraiser_id):
    """Get all updates for a specific fundraiser with their images"""
    try:
        updates = Update.get_by_fundraiser(fundraiser_id)
        
        # Fetch images for each update
        updates_with_images = []
        for update in updates:
            update_dict = update.to_dict()
            # Get images for this update
            images = UpdateImage.get_by_update(update.update_id)
            update_dict['images'] = [img.to_dict() for img in images]
            updates_with_images.append(update_dict)
        
        return jsonify({
            'updates': updates_with_images,
            'fundraiser_id': fundraiser_id,
            'count': len(updates_with_images),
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
@jwt_required()
def add_update_image(update_id):
    """Upload images for an update (multipart/form-data)"""
    try:
        # Verify the update exists
        update = Update.get_by_id(update_id)
        if not update:
            return jsonify({'error': 'Update not found', 'status': 'error'}), 404
        
        # Get uploaded files
        if 'images' not in request.files:
            print("No 'images' field in request.files")
            return jsonify({'error': 'No images provided', 'status': 'error'}), 400
        
        image_files = request.files.getlist('images')
        print(f"Number of images received for update {update_id}: {len(image_files)}")
        
        if not image_files:
            print("Image files list is empty")
            return jsonify({'error': 'No images provided', 'status': 'error'}), 400
        
        # Upload images
        use_cloudinary = current_app.config.get('USE_CLOUDINARY', False)
        uploaded_images = []
        
        for idx, image_file in enumerate(image_files):
            result, error = handle_file_upload(image_file, use_cloudinary, folder="update_images")
            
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
            saved_images = []
            for img_data in uploaded_images:
                image = UpdateImage.create(
                    update_id=update_id,
                    filename=img_data['filename'],
                    file_path=img_data['file_path'],
                    original_filename=img_data['original_filename'],
                    file_size=img_data['file_size'],
                    mime_type=img_data['mime_type'],
                    display_order=img_data['display_order']
                )
                if image:
                    saved_images.append(image)
            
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
