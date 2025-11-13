from flask import jsonify, request
from app.models.updates import Update
from app.models.update_images import UpdateImage
from . import updates_bp
import traceback


@updates_bp.route('/updates', methods=['GET'])
def get_all_updates():
    """Get all updates across all fundraisers"""
    try:
        updates = Update.get_all()
        return jsonify({
            'updates': [update.to_dict() for update in updates],
            'count': len(updates),
            'status': 'success'
        }), 200
    except Exception as e:
        print("ERROR in get_all_updates:", e)
        traceback.print_exc()
        return jsonify({'error': str(e), 'status': 'error'}), 500


@updates_bp.route('/fundraisers/<fundraiser_id>/updates', methods=['GET'])
def get_fundraiser_updates(fundraiser_id):
    """Get all updates for a specific fundraiser"""
    try:
        updates = Update.get_by_fundraiser(fundraiser_id)
        return jsonify({
            'updates': [update.to_dict() for update in updates],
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
    """Add a new image to an update"""
    try:
        # First verify the update exists
        update = Update.get_by_id(update_id)
        if not update:
            return jsonify({'error': 'Update not found', 'status': 'error'}), 404
        
        data = request.get_json()
        if not data:
            return jsonify({'error': 'No data provided', 'status': 'error'}), 400
        
        filename = data.get('filename')
        file_path = data.get('file_path')
        
        if not filename or not file_path:
            return jsonify({'error': 'Filename and file_path are required', 'status': 'error'}), 400
        
        image = UpdateImage.create(
            update_id=update_id,
            filename=filename,
            file_path=file_path,
            original_filename=data.get('original_filename'),
            file_size=data.get('file_size'),
            mime_type=data.get('mime_type'),
            display_order=data.get('display_order', 0)
        )
        
        if image:
            return jsonify({
                'image': image.to_dict(),
                'status': 'success',
                'message': 'Image added successfully'
            }), 201
        else:
            return jsonify({'error': 'Failed to add image', 'status': 'error'}), 500
            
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
