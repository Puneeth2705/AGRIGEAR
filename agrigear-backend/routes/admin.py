from flask import Blueprint, request, jsonify, send_from_directory
from models import db, User, Equipment, Booking
from flask_jwt_extended import jwt_required, get_jwt_identity, get_jwt
import os
import json

admin_bp = Blueprint('admin', __name__)

UPLOAD_FOLDER = os.environ.get('UPLOAD_FOLDER', 'secure_uploads/documents')

def check_admin():
    claims = get_jwt()
    if claims.get('role') != 'admin':
         return jsonify({'error': 'Unauthorized. Admin access required.'}), 403
    return None

@admin_bp.route('/dashboard/stats', methods=['GET'])
@jwt_required()
def get_stats():
    auth_err = check_admin()
    if auth_err: return auth_err

    total_farmers = User.query.filter_by(role='farmer').count()
    total_owners = User.query.filter_by(role='owner').count()
    total_equipments = Equipment.query.count()
    total_bookings = Booking.query.count()
    pending_verifications = User.query.filter_by(verification_status='pending').filter(User.role.in_(['farmer', 'owner'])).count()

    return jsonify({
         'total_farmers': total_farmers,
         'total_owners': total_owners,
         'total_equipments': total_equipments,
         'total_bookings': total_bookings,
         'pending_verifications': pending_verifications
    }), 200

@admin_bp.route('/users/pending', methods=['GET'])
@jwt_required()
def get_pending_users():
    auth_err = check_admin()
    if auth_err: return auth_err

    users = User.query.filter_by(verification_status='pending').filter(User.role.in_(['farmer', 'owner'])).all()
    results = []

    for user in users:
         results.append({
              'id': user.id,
              'name': user.name,
              'email': user.email,
              'role': user.role,
              'phone': user.phone,
              'address': user.address,
              'verification_status': user.verification_status,
              'aadhar_path': user.aadhar_path,
              'dl_path': user.dl_path,
              'created_at': user.created_at.isoformat() if user.created_at else None
         })

    return jsonify(results), 200

@admin_bp.route('/users/all', methods=['GET'])
@jwt_required()
def get_all_users():
    auth_err = check_admin()
    if auth_err: return auth_err

    role_filter = request.args.get('role')
    status_filter = request.args.get('status')

    query = User.query.filter(User.role.in_(['farmer', 'owner']))

    if role_filter:
        query = query.filter_by(role=role_filter)
    if status_filter and status_filter != 'all':
        query = query.filter_by(verification_status=status_filter)

    users = query.order_by(User.created_at.desc()).all()
    results = []

    for user in users:
         results.append({
              'id': user.id,
              'name': user.name,
              'email': user.email,
              'role': user.role,
              'phone': user.phone,
              'address': user.address,
              'verification_status': user.verification_status,
              'rejection_reason': user.rejection_reason,
              'aadhar_path': user.aadhar_path,
              'dl_path': user.dl_path,
              'created_at': user.created_at.isoformat() if user.created_at else None
         })

    return jsonify(results), 200

@admin_bp.route('/users/approve/<int:user_id>', methods=['POST'])
@jwt_required()
def approve_user(user_id):
    auth_err = check_admin()
    if auth_err: return auth_err

    user = User.query.get(user_id)
    if not user:
         return jsonify({'error': 'User not found'}), 404

    user.verification_status = 'approved'
    user.rejection_reason = None
    db.session.commit()

    return jsonify({'message': f'User {user.email} approved successfully'}), 200

@admin_bp.route('/users/reject/<int:user_id>', methods=['POST'])
@jwt_required()
def reject_user(user_id):
    auth_err = check_admin()
    if auth_err: return auth_err

    user = User.query.get(user_id)
    if not user:
         return jsonify({'error': 'User not found'}), 404

    data = request.get_json() or {}
    reason = data.get('reason', 'Documents could not be verified.')

    user.verification_status = 'rejected'
    user.rejection_reason = reason
    db.session.commit()

    return jsonify({'message': f'User {user.email} rejected', 'reason': reason}), 200

@admin_bp.route('/documents/<path:filename>', methods=['GET'])
@jwt_required()
def serve_document(filename):
    """Serve private uploads to administrators only."""
    auth_err = check_admin()
    if auth_err:
        return auth_err

    upload_dir = os.path.abspath(UPLOAD_FOLDER)
    return send_from_directory(upload_dir, filename)

@admin_bp.route('/equipment_files/<path:filename>', methods=['GET'])
def serve_equipment_file(filename):
    """Securely serve uploaded equipment files (photos and bills). Documents require authentication."""
    if '_doc_' in filename or filename.lower().endswith('.pdf'):
        from flask_jwt_extended import verify_jwt_in_request
        verify_jwt_in_request()
        auth_err = check_admin()
        if auth_err:
            return auth_err
    upload_dir = os.path.abspath('secure_uploads/equipments')
    return send_from_directory(upload_dir, filename)

@admin_bp.route('/equipments/all', methods=['GET'])
@jwt_required()
def get_all_equipments():
    auth_err = check_admin()
    if auth_err: return auth_err

    status_filter = request.args.get('status', 'all')

    query = Equipment.query
    if status_filter == 'approved':
        query = query.filter_by(is_approved=True)
    elif status_filter == 'pending':
        query = query.filter_by(is_approved=False)

    equipments = query.order_by(Equipment.created_at.desc()).all()
    results = []

    for eq in equipments:
         owner = User.query.get(eq.owner_id)
         try:
             photo_paths = json.loads(eq.photos) if eq.photos else []
         except Exception:
             photo_paths = []

         results.append({
              'id': eq.id,
              'owner_name': owner.name if owner else "Unknown Owner",
              'category': eq.category,
              'model_name': eq.model_name,
              'price_per_hour': eq.price_per_hour,
              'price_per_day': eq.price_per_day,
              'location': eq.location,
              'photos': photo_paths,
              'documents': eq.documents,
              'is_approved': eq.is_approved
         })

    return jsonify(results), 200

@admin_bp.route('/equipments/pending', methods=['GET'])
@jwt_required()
def get_pending_equipments():
    auth_err = check_admin()
    if auth_err: return auth_err

    equipments = Equipment.query.filter_by(is_approved=False).all()
    results = []

    for eq in equipments:
         owner = User.query.get(eq.owner_id)
         results.append({
              'id': eq.id,
              'owner_name': owner.name,
              'category': eq.category,
              'model_name': eq.model_name,
              'documents': eq.documents
         })

    return jsonify(results), 200

@admin_bp.route('/equipments/approve/<int:eq_id>', methods=['POST'])
@jwt_required()
def approve_equipment(eq_id):
    auth_err = check_admin()
    if auth_err: return auth_err

    eq = Equipment.query.get(eq_id)
    if not eq:
         return jsonify({'error': 'Equipment not found'}), 404

    eq.is_approved = True
    db.session.commit()

    return jsonify({'message': f'Equipment {eq.model_name} approved successfully'}), 200

@admin_bp.route('/equipments/reject/<int:eq_id>', methods=['POST'])
@jwt_required()
def reject_equipment(eq_id):
    auth_err = check_admin()
    if auth_err: return auth_err

    eq = Equipment.query.get(eq_id)
    if not eq:
         return jsonify({'error': 'Equipment not found'}), 404

    db.session.delete(eq)
    db.session.commit()

    return jsonify({'message': f'Equipment rejected and removed.'}), 200

@admin_bp.route('/bookings/all', methods=['GET'])
@jwt_required()
def get_all_bookings():
    auth_err = check_admin()
    if auth_err: return auth_err

    bookings = Booking.query.order_by(Booking.created_at.desc()).all()
    results = []

    for b in bookings:
        eq = Equipment.query.get(b.equipment_id)
        farmer = User.query.get(b.farmer_id)
        owner = User.query.get(eq.owner_id) if eq else None

        results.append({
            'id': b.id,
            'start_time': b.start_time.isoformat() if b.start_time else None,
            'end_time': b.end_time.isoformat() if b.end_time else None,
            'status': b.status,
            'total_price': b.total_price,
            'farmer_name': farmer.name if farmer else "Unknown Farmer",
            'owner_name': owner.name if owner else "Unknown Owner",
            'equipment_model': eq.model_name if eq else "Unknown Equipment",
            'category': eq.category if eq else "N/A",
            'location': eq.location if eq else "N/A",
            'created_at': b.created_at.isoformat() if b.created_at else None
        })

    return jsonify(results), 200

@admin_bp.route('/reports/analytics', methods=['GET'])
@jwt_required()
def get_analytics():
    auth_err = check_admin()
    if auth_err: return auth_err

    categories = db.session.query(Equipment.category, db.func.count(Equipment.id)).group_by(Equipment.category).all()
    category_data = [{'category': c[0], 'count': c[1]} for c in categories]

    statuses = db.session.query(Booking.status, db.func.count(Booking.id)).group_by(Booking.status).all()
    status_data = [{'status': s[0], 'count': s[1]} for s in statuses]

    total_revenue = db.session.query(db.func.sum(Booking.total_price)).filter_by(status='completed').scalar() or 0.0

    farmers_count = User.query.filter_by(role='farmer').count()
    owners_count = User.query.filter_by(role='owner').count()
    admin_count = User.query.filter_by(role='admin').count()

    recent_bookings = Booking.query.order_by(Booking.created_at.desc()).limit(7).all()
    booking_trends = []
    for rb in recent_bookings:
        eq = Equipment.query.get(rb.equipment_id)
        booking_trends.append({
            'date': rb.created_at.strftime('%Y-%m-%d'),
            'amount': rb.total_price,
            'equipment': eq.model_name if eq else 'Unknown'
        })
    booking_trends.reverse()

    return jsonify({
        'category_distribution': category_data,
        'status_distribution': status_data,
        'total_revenue': total_revenue,
        'user_stats': {
            'farmers': farmers_count,
            'owners': owners_count,
            'admins': admin_count
        },
        'booking_trends': booking_trends
    }), 200

