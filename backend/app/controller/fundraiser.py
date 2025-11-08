from flask import jsonify, request
from app.database import execute_query
from . import fundraisers_bp
@fundraisers_bp.route('/fundraisers', methods=['GET'])
def get_fundraisers():
    """Get all approved and active fundraisers"""
    try:
        query = """
            SELECT 
                fundraiser_id,
                organizer_id,
                title,
                organizer,
                goal_money,
                goal_date,
                fundraiser_status,
                approval_status,
                description,
                image,
                time_created
            FROM fundraiser
            WHERE approval_status = 'approved'
            AND fundraiser_status = 'active'
            ORDER BY time_created DESC
        """
        
        fundraisers = execute_query(query, fetch=True)
        
        # Convert to list of dicts and handle decimal/datetime serialization
        result = []
        for fundraiser in fundraisers:
            item = dict(fundraiser)
            # Convert Decimal to float
            if item['goal_money']:
                item['goal_money'] = float(item['goal_money'])
            # Convert datetime to ISO string
            if item['goal_date']:
                item['goal_date'] = item['goal_date'].isoformat()
            if item['time_created']:
                item['time_created'] = item['time_created'].isoformat()
            result.append(item)
        
        return jsonify({
            'fundraisers': result,
            'count': len(result),
            'status': 'success'
        }), 200
        
    except Exception as e:
        return jsonify({
            'error': str(e),
            'status': 'error'
        }), 500

@fundraisers_bp.route('/fundraisers/<fundraiser_id>', methods=['GET'])
def get_fundraiser(fundraiser_id):
    """Get a specific fundraiser by ID"""
    try:
        query = """
            SELECT 
                fundraiser_id,
                organizer_id,
                title,
                organizer,
                goal_money,
                goal_date,
                fundraiser_status,
                approval_status,
                description,
                image,
                time_created
            FROM fundraiser
            WHERE fundraiser_id = %s
        """
        
        fundraiser = execute_query(query, params=(fundraiser_id,), fetch=True, fetch_one=True)
        
        if not fundraiser:
            return jsonify({
                'error': 'Fundraiser not found',
                'status': 'error'
            }), 404
        
        # Convert to dict and handle serialization
        result = dict(fundraiser)
        if result['goal_money']:
            result['goal_money'] = float(result['goal_money'])
        if result['goal_date']:
            result['goal_date'] = result['goal_date'].isoformat()
        if result['time_created']:
            result['time_created'] = result['time_created'].isoformat()
        
        return jsonify({
            'fundraiser': result,
            'status': 'success'
        }), 200
        
    except Exception as e:
        return jsonify({
            'error': str(e),
            'status': 'error'
        }), 500

@fundraisers_bp.route('/fundraisers', methods=['POST'])
def create_fundraiser():
    """Create a new fundraiser"""
    try:
        data = request.get_json()
        
        # Validate required fields
        required_fields = ['organizer_id', 'title', 'organizer', 'description']
        for field in required_fields:
            if field not in data:
                return jsonify({
                    'error': f'Missing required field: {field}',
                    'status': 'error'
                }), 400
        
        # Check that either goal_money or goal_date is provided (not both)
        if not (bool(data.get('goal_money')) ^ bool(data.get('goal_date'))):
            return jsonify({
                'error': 'Must provide either goal_money or goal_date, not both',
                'status': 'error'
            }), 400
        
        query = """
            INSERT INTO fundraiser 
            (organizer_id, title, organizer, goal_money, goal_date, description, image)
            VALUES (%s, %s, %s, %s, %s, %s, %s)
            RETURNING fundraiser_id
        """
        
        params = (
            data['organizer_id'],
            data['title'],
            data['organizer'],
            data.get('goal_money'),
            data.get('goal_date'),
            data['description'],
            data.get('image')
        )
        
        result = execute_query(query, params=params, fetch=True, fetch_one=True)
        
        return jsonify({
            'fundraiser_id': result['fundraiser_id'],
            'message': 'Fundraiser created successfully',
            'status': 'success'
        }), 201
        
    except Exception as e:
        return jsonify({
            'error': str(e),
            'status': 'error'
        }), 500