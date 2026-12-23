from flask import Blueprint, request, jsonify
from models import db, Booking, Equipment, User, Notification
from flask_jwt_extended import jwt_required, get_jwt_identity, get_jwt
from datetime import datetime
import json

booking_bp = Blueprint('booking', __name__)

@booking_bp.route('/create', methods=['POST'])
@jwt_required()
def create_booking():
    claims = get_jwt()
    if claims.get('role') != 'farmer':
        return jsonify({'error': 'Only farmers can book equipment'}), 403

    user_id = get_jwt_identity()

    farmer = User.query.get(user_id)
    if not farmer or farmer.verification_status != 'approved':
        return jsonify({'error': 'Your account must be verified before booking equipment.'}), 403

    data = request.get_json()

    required_fields = ['equipment_id', 'start_time', 'end_time']
    if not all(field in data for field in required_fields):
        return jsonify({'error': 'Missing required fields'}), 400

    eq = Equipment.query.get(data['equipment_id'])
    if not eq or not eq.is_approved:
        return jsonify({'error': 'Equipment not found or unavailable'}), 404

    try:
        st = datetime.fromisoformat(data['start_time'].replace('Z', '+00:00'))
        et = datetime.fromisoformat(data['end_time'].replace('Z', '+00:00'))
    except ValueError:
        return jsonify({'error': 'Invalid date format. Use ISO format.'}), 400

    rental_type = data.get('rental_type', 'day')
    rental_days = data.get('rental_days', 0)
    rental_hours = data.get('rental_hours', 0)
    include_operator = data.get('include_operator', False)

    operator_cost = 0.0
    if include_operator and eq.has_operator:
        if rental_type == 'hour' and rental_hours > 0:
            operator_cost = rental_hours * eq.operator_price_per_hour
        elif rental_type == 'day' and rental_days > 0:
            operator_cost = rental_days * eq.operator_price_per_day

    if rental_type == 'hour' and rental_hours > 0:
        total_price = (rental_hours * eq.price_per_hour) + operator_cost
    elif rental_type == 'day' and rental_days > 0:
        total_price = (rental_days * eq.price_per_day) + operator_cost
    else:
        duration_hours = (et - st).total_seconds() / 3600
        if include_operator and eq.has_operator:
            operator_cost = duration_hours * eq.operator_price_per_hour
        total_price = (duration_hours * eq.price_per_hour) + operator_cost

    new_booking = Booking(
        equipment_id=eq.id,
        farmer_id=user_id,
        start_time=st,
        end_time=et,
        status='pending',
        total_price=total_price,
        include_operator=include_operator,
        operator_cost=operator_cost
    )

    db.session.add(new_booking)
    db.session.commit()

    return jsonify({
        'message': 'Booking requested successfully. Waiting for owner approval.',
        'booking_id': new_booking.id,
        'total_price': total_price,
        'pricing_breakdown': {
            'rental_type': rental_type,
            'days': rental_days,
            'hours': rental_hours,
            'daily_rate': eq.price_per_day,
            'hourly_rate': eq.price_per_hour
        }
    }), 201

@booking_bp.route('/owner-bookings', methods=['GET'])
@jwt_required()
def get_owner_bookings():
    claims = get_jwt()
    if claims.get('role') != 'owner':
        return jsonify({'error': 'Unauthorized'}), 403

    owner_id = get_jwt_identity()

    equipments = Equipment.query.filter_by(owner_id=owner_id).all()
    eq_ids = [eq.id for eq in equipments]

    if not eq_ids:
        return jsonify([]), 200

    bookings = Booking.query.filter(Booking.equipment_id.in_(eq_ids)).all()

    results = []
    for b in bookings:
        farmer = User.query.get(b.farmer_id)
        eq = Equipment.query.get(b.equipment_id)
        if not farmer or not eq:
            continue

        duration_hrs = (b.end_time - b.start_time).total_seconds() / 3600

        is_hourly = False
        duration_days_paid = 0

        if eq.price_per_day > 0 and abs((b.total_price / eq.price_per_day) - round(b.total_price / eq.price_per_day)) < 0.01:
            is_hourly = False
            duration_days_paid = round(b.total_price / eq.price_per_day)
        elif eq.price_per_hour > 0 and abs((b.total_price / eq.price_per_hour) - round(b.total_price / eq.price_per_hour)) < 0.01:
            is_hourly = True
            duration_hrs = round(b.total_price / eq.price_per_hour)
        else:
            day_diff = (b.end_time.date() - b.start_time.date()).days + 1
            is_hourly = duration_hrs <= 12 and day_diff <= 1
            duration_days_paid = day_diff

        try:
            photo_paths = json.loads(eq.photos) if eq.photos else []
        except Exception:
            photo_paths = []

        results.append({
            'booking_id': b.id,
            'equipment_name': eq.model_name,
            'equipment_category': eq.category,
            'location': eq.location,
            'farmer_name': farmer.name,
            'farmer_phone': farmer.phone,
            'farmer_location': farmer.address,
            'start_time': b.start_time.isoformat() + 'Z',
            'end_time': b.end_time.isoformat() + 'Z',
            'total_price': b.total_price,
            'price_per_hour': eq.price_per_hour,
            'price_per_day': eq.price_per_day,
            'duration_days': 0 if is_hourly else duration_days_paid,
            'duration_hours': round(duration_hrs, 1) if is_hourly else 0,
            'rental_type': 'hour' if is_hourly else 'day',
            'status': b.status,
            'include_operator': b.include_operator,
            'operator_cost': b.operator_cost,
            'photos': photo_paths
        })

    return jsonify(results), 200

@booking_bp.route('/owner-summary', methods=['GET'])
@jwt_required()
def get_owner_booking_summary():
    if get_jwt().get('role') != 'owner':
        return jsonify({'error': 'Unauthorized'}), 403

    owner_id = get_jwt_identity()
    equipment_count = Equipment.query.filter_by(owner_id=owner_id).count()
    status_rows = db.session.query(Booking.status, db.func.count(Booking.id)) \
        .join(Equipment, Booking.equipment_id == Equipment.id) \
        .join(User, Booking.farmer_id == User.id) \
        .filter(Equipment.owner_id == owner_id) \
        .group_by(Booking.status).all()
    counts = dict(status_rows)

    return jsonify({
        'equipment': equipment_count,
        'waiting': counts.get('pending', 0),
        'approved': counts.get('approved', 0),
        'active': counts.get('active', 0),
        'completed': counts.get('completed', 0),
    }), 200

@booking_bp.route('/approve/<int:booking_id>', methods=['POST'])
@jwt_required()
def approve_booking(booking_id):
    claims = get_jwt()
    if claims.get('role') != 'owner':
        return jsonify({'error': 'Unauthorized'}), 403

    owner_id = get_jwt_identity()
    booking = Booking.query.get(booking_id)

    if not booking:
        return jsonify({'error': 'Booking not found'}), 404

    eq = Equipment.query.get(booking.equipment_id)
    if not eq or str(eq.owner_id) != str(owner_id):
        return jsonify({'error': 'Unauthorized access to this equipment'}), 403

    if booking.status != 'pending':
        return jsonify({'error': 'Can only approve pending bookings'}), 400

    day_diff = (booking.end_time.date() - booking.start_time.date()).days + 1
    duration_delta = booking.end_time - booking.start_time

    if abs(booking.total_price - (day_diff * eq.price_per_day)) < 0.01:
        from datetime import timedelta
        duration_delta = timedelta(days=day_diff)

    booking.start_time = datetime.utcnow()
    booking.end_time = booking.start_time + duration_delta

    booking.status = 'approved'
    eq.is_available = False

    notification = Notification(
        user_id=booking.farmer_id,
        message=f"Your booking for {eq.model_name} has been approved. Please complete payment."
    )
    db.session.add(notification)

    db.session.commit()

    return jsonify({'message': 'Booking approved! Rental is now active.'}), 200

@booking_bp.route('/reject/<int:booking_id>', methods=['POST'])
@jwt_required()
def reject_booking(booking_id):
    claims = get_jwt()
    if claims.get('role') != 'owner':
        return jsonify({'error': 'Unauthorized'}), 403

    owner_id = get_jwt_identity()
    booking = Booking.query.get(booking_id)
    if not booking:
        return jsonify({'error': 'Booking not found'}), 404

    eq = Equipment.query.get(booking.equipment_id)
    if not eq or str(eq.owner_id) != str(owner_id):
        return jsonify({'error': 'Unauthorized access to this equipment'}), 403

    if booking.status != 'pending':
        return jsonify({'error': 'Can only reject pending bookings'}), 400

    booking.status = 'rejected'

    notification = Notification(
        user_id=booking.farmer_id,
        message=f"Your booking for {eq.model_name} was rejected."
    )
    db.session.add(notification)

    db.session.commit()

    return jsonify({'message': 'Booking rejected.'}), 200

@booking_bp.route('/cancel/<int:booking_id>', methods=['POST'])
@jwt_required()
def cancel_booking(booking_id):
    claims = get_jwt()
    if claims.get('role') != 'farmer':
        return jsonify({'error': 'Unauthorized'}), 403

    farmer_id = get_jwt_identity()
    booking = Booking.query.get(booking_id)
    if not booking or str(booking.farmer_id) != str(farmer_id):
        return jsonify({'error': 'Booking not found or unauthorized'}), 404

    if booking.status != 'pending':
        return jsonify({'error': 'Can only cancel pending bookings'}), 400

    booking.status = 'cancelled_by_farmer'
    db.session.commit()

    return jsonify({'message': 'Booking request cancelled successfully.'}), 200

@booking_bp.route('/owner-cancel/<int:booking_id>', methods=['POST'])
@jwt_required()
def owner_cancel_booking(booking_id):
    claims = get_jwt()
    if claims.get('role') != 'owner':
        return jsonify({'error': 'Unauthorized'}), 403

    owner_id = get_jwt_identity()
    booking = Booking.query.get(booking_id)
    if not booking:
        return jsonify({'error': 'Booking not found'}), 404

    eq = Equipment.query.get(booking.equipment_id)
    if not eq or str(eq.owner_id) != str(owner_id):
        return jsonify({'error': 'Unauthorized access to this equipment'}), 403

    if booking.status not in ['approved', 'active']:
        return jsonify({'error': 'Can only cancel approved or active bookings'}), 400

    booking.status = 'cancelled_by_owner'
    eq.is_available = True

    notification = Notification(
        user_id=booking.farmer_id,
        message=f"Your booking for {eq.model_name} was cancelled by the Owner."
    )
    db.session.add(notification)

    db.session.commit()

    return jsonify({'message': 'Booking cancelled by Owner successfully.'}), 200

@booking_bp.route('/pay/<int:booking_id>', methods=['POST'])
@jwt_required()
def pay_booking(booking_id):
    claims = get_jwt()
    if claims.get('role') != 'farmer':
        return jsonify({'error': 'Unauthorized'}), 403

    farmer_id = get_jwt_identity()
    booking = Booking.query.get(booking_id)

    if not booking or str(booking.farmer_id) != str(farmer_id):
        return jsonify({'error': 'Booking not found or unauthorized'}), 404

    if booking.status != 'approved':
        return jsonify({'error': 'Booking must be approved by owner before payment and verification'}), 400

    booking.status = 'active'
    db.session.commit()

    return jsonify({'message': 'Payment successful and equipment verified. Rental is now active.'}), 200

@booking_bp.route('/farmer-bookings', methods=['GET'])
@jwt_required()
def get_farmer_bookings():
    claims = get_jwt()
    if claims.get('role') != 'farmer':
        return jsonify({'error': 'Unauthorized'}), 403

    farmer_id = get_jwt_identity()

    bookings = Booking.query.filter_by(farmer_id=farmer_id).order_by(Booking.created_at.desc()).all()
    results = []

    for b in bookings:
        eq = Equipment.query.get(b.equipment_id)
        if not eq:
            continue
        owner = User.query.get(eq.owner_id)
        if not owner:
            continue

        duration_hrs = (b.end_time - b.start_time).total_seconds() / 3600

        is_hourly = False
        duration_days_paid = 0

        if eq.price_per_day > 0 and abs((b.total_price / eq.price_per_day) - round(b.total_price / eq.price_per_day)) < 0.01:
            is_hourly = False
            duration_days_paid = round(b.total_price / eq.price_per_day)
        elif eq.price_per_hour > 0 and abs((b.total_price / eq.price_per_hour) - round(b.total_price / eq.price_per_hour)) < 0.01:
            is_hourly = True
            duration_hrs = round(b.total_price / eq.price_per_hour)
        else:
            day_diff = (b.end_time.date() - b.start_time.date()).days + 1
            is_hourly = duration_hrs <= 12 and day_diff <= 1
            duration_days_paid = day_diff

        try:
            photo_paths = json.loads(eq.photos) if eq.photos else []
        except Exception:
            photo_paths = []

        results.append({
            'booking_id': b.id,
            'equipment_name': eq.model_name,
            'equipment_category': eq.category,
            'owner_name': owner.name,
            'owner_phone': owner.phone,
            'location': eq.location,
            'start_time': b.start_time.isoformat() + 'Z',
            'end_time': b.end_time.isoformat() + 'Z',
            'total_price': b.total_price,
            'price_per_hour': eq.price_per_hour,
            'price_per_day': eq.price_per_day,
            'duration_days': 0 if is_hourly else duration_days_paid,
            'duration_hours': round(duration_hrs, 1) if is_hourly else 0,
            'rental_type': 'hour' if is_hourly else 'day',
            'status': b.status,
            'rating': b.rating,
            'rated': bool(b.rating),
            'include_operator': b.include_operator,
            'operator_cost': b.operator_cost,
            'photos': photo_paths
        })

    return jsonify(results), 200

@booking_bp.route('/farmer-summary', methods=['GET'])
@jwt_required()
def get_farmer_booking_summary():
    if get_jwt().get('role') != 'farmer':
        return jsonify({'error': 'Unauthorized'}), 403

    farmer_id = get_jwt_identity()
    status_rows = db.session.query(Booking.status, db.func.count(Booking.id)) \
        .join(Equipment, Booking.equipment_id == Equipment.id) \
        .join(User, Equipment.owner_id == User.id) \
        .filter(Booking.farmer_id == farmer_id) \
        .group_by(Booking.status).all()
    counts = dict(status_rows)

    return jsonify({
        'total': sum(counts.values()),
        'waiting': counts.get('pending', 0),
        'approved': counts.get('approved', 0),
        'active': counts.get('active', 0),
        'completed': counts.get('completed', 0),
    }), 200

@booking_bp.route('/complete/<int:booking_id>', methods=['POST'])
@jwt_required()
def complete_booking(booking_id):
    claims = get_jwt()
    if claims.get('role') != 'owner':
        return jsonify({'error': 'Unauthorized'}), 403

    owner_id = get_jwt_identity()
    booking = Booking.query.get(booking_id)
    if not booking:
        return jsonify({'error': 'Booking not found'}), 404

    eq = Equipment.query.get(booking.equipment_id)
    if not eq or str(eq.owner_id) != str(owner_id):
        return jsonify({'error': 'Unauthorized access to this equipment'}), 403

    if booking.status != 'active':
        return jsonify({'error': 'Can only complete active bookings'}), 400

    booking.status = 'completed'
    eq.is_available = True

    notification = Notification(
        user_id=booking.farmer_id,
        message=f"Your rental for {eq.model_name} has been marked as completed by the owner."
    )
    db.session.add(notification)

    db.session.commit()

    return jsonify({'message': 'Rental marked as completed. Equipment returned.'}), 200

@booking_bp.route('/rate/<int:booking_id>', methods=['POST'])
@jwt_required()
def rate_booking(booking_id):
    claims = get_jwt()
    if claims.get('role') != 'farmer':
        return jsonify({'error': 'Unauthorized'}), 403

    farmer_id = get_jwt_identity()
    booking = Booking.query.get(booking_id)

    if not booking or str(booking.farmer_id) != str(farmer_id):
        return jsonify({'error': 'Booking not found or unauthorized'}), 404

    if booking.status != 'completed':
        return jsonify({'error': 'You can only rate completed rentals.'}), 400

    data = request.get_json()
    rating = data.get('rating')

    if not rating or not (1 <= int(rating) <= 5):
        return jsonify({'error': 'Invalid rating. Must be between 1 and 5.'}), 400

    booking.rating = int(rating)
    db.session.commit()

    return jsonify({'message': 'Rating submitted successfully!', 'rating': booking.rating}), 200
