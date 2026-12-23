from flask import Blueprint, request, jsonify
from models import db, Equipment, User, Booking
from flask_jwt_extended import jwt_required, get_jwt_identity, get_jwt
import os
import json
from werkzeug.utils import secure_filename

equipment_bp = Blueprint('equipment', __name__)

UPLOAD_FOLDER = os.environ.get('UPLOAD_FOLDER', 'secure_uploads/equipments')
os.makedirs(UPLOAD_FOLDER, exist_ok=True)
ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg', 'pdf'}

def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

@equipment_bp.route('/add', methods=['POST'])
@jwt_required()
def add_equipment():
    claims = get_jwt()
    if claims.get('role') != 'owner':
        return jsonify({'error': 'Only owners can add equipment'}), 403

    user_id = get_jwt_identity()

    owner = User.query.get(user_id)
    if not owner or owner.verification_status != 'approved':
        return jsonify({'error': 'Your account must be verified before adding equipment.'}), 403

    data = request.form

    required_fields = ['category', 'model_name', 'price_per_hour', 'price_per_day', 'location']
    if not all(field in data for field in required_fields):
        return jsonify({'error': 'Missing required fields'}), 400

    photos = request.files.getlist('photos')
    if len(photos) < 3:
         return jsonify({'error': 'Minimum 3 photos are required'}), 400

    if 'document' not in request.files:
         return jsonify({'error': 'Equipment document/bill is required'}), 400

    document = request.files['document']

    photo_paths = []
    for photo in photos:
        if photo and allowed_file(photo.filename):
             filename = secure_filename(f"{user_id}_{data['model_name']}_{photo.filename}")
             path = os.path.join(UPLOAD_FOLDER, filename)
             photo.save(path)
             photo_paths.append(path)
        else:
            return jsonify({'error': f'Invalid file type in photos: {photo.filename}'}), 400

    if document and allowed_file(document.filename):
         doc_filename = secure_filename(f"{user_id}_{data['model_name']}_doc_{document.filename}")
         doc_path = os.path.join(UPLOAD_FOLDER, doc_filename)
         document.save(doc_path)
    else:
        return jsonify({'error': 'Invalid document file type'}), 400

    has_operator_val = data.get('has_operator') == 'true' or data.get('has_operator') == '1' or data.get('has_operator') is True
    operator_price_per_hour_val = float(data.get('operator_price_per_hour', 0.0) or 0.0)
    operator_price_per_day_val = float(data.get('operator_price_per_day', 0.0) or 0.0)

    new_equipment = Equipment(
        owner_id=user_id,
        category=data['category'],
        model_name=data['model_name'],
        price_per_hour=float(data['price_per_hour']),
        price_per_day=float(data['price_per_day']),
        location=data['location'],
        photos=json.dumps(photo_paths),
        documents=doc_path,
        has_operator=has_operator_val,
        operator_price_per_hour=operator_price_per_hour_val,
        operator_price_per_day=operator_price_per_day_val
    )

    try:
        db.session.add(new_equipment)
        db.session.commit()
        return jsonify({'message': 'Equipment added successfully. Pending admin approval.'}), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': 'Failed to add equipment', 'details': str(e)}), 500

@equipment_bp.route('/list', methods=['GET'])
def list_equipments():
    category = request.args.get('category')
    location = request.args.get('location')
    max_price_hour = request.args.get('max_price_hour')
    max_price_day = request.args.get('max_price_day')

    query = Equipment.query.filter_by(is_approved=True, is_available=True)

    if category:
        query = query.filter(Equipment.category.ilike(f'%{category}%'))
    if location:
        query = query.filter(Equipment.location.ilike(f'%{location}%'))
    if max_price_hour:
        query = query.filter(Equipment.price_per_hour <= float(max_price_hour))
    if max_price_day:
        query = query.filter(Equipment.price_per_day <= float(max_price_day))

    equipments = query.all()
    results = []

    for eq in equipments:
        results.append({
            'id': eq.id,
            'owner_id': eq.owner_id,
            'category': eq.category,
            'model_name': eq.model_name,
            'price_per_hour': eq.price_per_hour,
            'price_per_day': eq.price_per_day,
            'location': eq.location,
            'photos': json.loads(eq.photos),
            'has_operator': eq.has_operator,
            'operator_price_per_hour': eq.operator_price_per_hour,
            'operator_price_per_day': eq.operator_price_per_day
        })

    return jsonify(results), 200

@equipment_bp.route('/my-equipments', methods=['GET'])
@jwt_required()
def my_equipments():
    claims = get_jwt()
    if claims.get('role') != 'owner':
        return jsonify({'error': 'Unauthorized'}), 403

    user_id = get_jwt_identity()
    equipments = Equipment.query.filter_by(owner_id=user_id).order_by(Equipment.created_at.desc()).all()

    results = []
    for eq in equipments:
        results.append({
            'id': eq.id,
            'category': eq.category,
            'model_name': eq.model_name,
            'price_per_hour': eq.price_per_hour,
            'price_per_day': eq.price_per_day,
            'location': eq.location,
            'is_approved': eq.is_approved,
            'is_available': eq.is_available,
            'photos': json.loads(eq.photos),
            'has_operator': eq.has_operator,
            'operator_price_per_hour': eq.operator_price_per_hour,
            'operator_price_per_day': eq.operator_price_per_day
        })

    return jsonify(results), 200

@equipment_bp.route('/<int:eq_id>', methods=['GET'])
def get_equipment_details(eq_id):
    eq = Equipment.query.get(eq_id)
    if not eq:
        return jsonify({'error': 'Equipment not found'}), 404

    owner = User.query.get(eq.owner_id)

    is_authorized = eq.is_approved and eq.is_available
    if not is_authorized:
        try:
            from flask_jwt_extended import verify_jwt_in_request
            verify_jwt_in_request()
            claims = get_jwt()
            user_id = get_jwt_identity()
            if claims.get('role') == 'admin' or str(eq.owner_id) == str(user_id):
                is_authorized = True
        except:
             pass

    if not is_authorized:
        return jsonify({'error': 'Equipment not found or unavailable'}), 404

    owner_data = {
         'name': owner.name,
         'phone': owner.phone,
         'memberSince': owner.created_at.strftime('%Y') if owner.created_at else 'N/A',
         'rating': 4.5, 
         'rentalsCompleted': Booking.query.filter_by(status='completed').join(Equipment).filter(Equipment.owner_id == owner.id).count()
    }

    features_list = [f"{eq.category} equipment", "Verified Owner", "Quality checked"]
    if eq.has_operator:
        features_list.append("Operator Available")

    result = {
        'id': eq.id,
        'category': eq.category,
        'model_name': eq.model_name,
        'price_per_hour': eq.price_per_hour,
        'price_per_day': eq.price_per_day,
        'location': eq.location,
        'is_available': eq.is_available,
        'photos': json.loads(eq.photos),
        'owner': owner_data,
        'has_operator': eq.has_operator,
        'operator_price_per_hour': eq.operator_price_per_hour,
        'operator_price_per_day': eq.operator_price_per_day,
        'description': f"{eq.model_name} available for rent in {eq.location}. Well maintained.",
        'features': features_list
    }

    return jsonify(result), 200

@equipment_bp.route('/<int:eq_id>', methods=['PUT'])
@jwt_required()
def update_equipment(eq_id):
    claims = get_jwt()
    if claims.get('role') != 'owner':
        return jsonify({'error': 'Unauthorized'}), 403

    user_id = get_jwt_identity()
    eq = Equipment.query.get(eq_id)
    if not eq:
        return jsonify({'error': 'Equipment not found'}), 404

    if str(eq.owner_id) != str(user_id):
        return jsonify({'error': 'Unauthorized to modify this equipment'}), 403

    data = request.get_json() or {}

    if 'category' in data:
        eq.category = data['category']
    if 'model_name' in data:
        eq.model_name = data['model_name']
    if 'price_per_hour' in data:
        eq.price_per_hour = float(data['price_per_hour'])
    if 'price_per_day' in data:
        eq.price_per_day = float(data['price_per_day'])
    if 'location' in data:
        eq.location = data['location']
    if 'has_operator' in data:
        eq.has_operator = bool(data['has_operator'])
    if 'operator_price_per_hour' in data:
        eq.operator_price_per_hour = float(data['operator_price_per_hour'])
    if 'operator_price_per_day' in data:
        eq.operator_price_per_day = float(data['operator_price_per_day'])
    if 'is_available' in data:
        eq.is_available = bool(data['is_available'])

    try:
        db.session.commit()
        return jsonify({'message': 'Equipment updated successfully', 'equipment': {
            'id': eq.id,
            'category': eq.category,
            'model_name': eq.model_name,
            'price_per_hour': eq.price_per_hour,
            'price_per_day': eq.price_per_day,
            'location': eq.location,
            'is_approved': eq.is_approved,
            'is_available': eq.is_available,
            'has_operator': eq.has_operator,
            'operator_price_per_hour': eq.operator_price_per_hour,
            'operator_price_per_day': eq.operator_price_per_day
        }}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': 'Failed to update equipment', 'details': str(e)}), 500

@equipment_bp.route('/<int:eq_id>', methods=['DELETE'])
@jwt_required()
def delete_equipment(eq_id):
    claims = get_jwt()
    if claims.get('role') != 'owner':
        return jsonify({'error': 'Unauthorized'}), 403

    user_id = get_jwt_identity()
    eq = Equipment.query.get(eq_id)
    if not eq:
        return jsonify({'error': 'Equipment not found'}), 404

    if str(eq.owner_id) != str(user_id):
        return jsonify({'error': 'Unauthorized to delete this equipment'}), 403

    active_bookings = Booking.query.filter(Booking.equipment_id == eq_id, Booking.status.in_(['pending', 'active'])).count()
    if active_bookings > 0:
        return jsonify({'error': 'Cannot delete equipment with active or pending bookings'}), 400

    try:
        Booking.query.filter_by(equipment_id=eq_id).delete()
        db.session.delete(eq)
        db.session.commit()
        return jsonify({'message': 'Equipment deleted successfully'}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': 'Failed to delete equipment', 'details': str(e)}), 500
