from flask import Blueprint, request, jsonify
from models import db, User
from flask_jwt_extended import create_access_token, create_refresh_token, jwt_required, get_jwt_identity
import os
from werkzeug.utils import secure_filename

auth_bp = Blueprint('auth', __name__)

UPLOAD_FOLDER = os.environ.get('UPLOAD_FOLDER', 'secure_uploads/documents')
os.makedirs(UPLOAD_FOLDER, exist_ok=True)
ALLOWED_EXTENSIONS = {'pdf', 'png', 'jpg', 'jpeg'}

def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

@auth_bp.route('/register', methods=['POST'])
def register():
    data = request.form

    required_fields = ['role', 'name', 'email', 'phone', 'password', 'address']
    if not all(field in data for field in required_fields):
        return jsonify({'error': 'Missing required fields'}), 400

    if data['role'] not in ['farmer', 'owner']:
        return jsonify({'error': 'Invalid role. Must be farmer or owner.'}), 400

    if User.query.filter_by(email=data['email']).first():
        return jsonify({'error': 'Email already registered'}), 400

    if 'aadhar' not in request.files or 'dl' not in request.files:
        return jsonify({'error': 'Both Aadhar and DL documents are mandatory'}), 400

    aadhar_file = request.files['aadhar']
    dl_file = request.files['dl']

    if aadhar_file.filename == '' or dl_file.filename == '':
        return jsonify({'error': 'No selected file for Aadhar or DL'}), 400

    if not (allowed_file(aadhar_file.filename) and allowed_file(dl_file.filename)):
       return jsonify({'error': 'Invalid file type. Allowed types: PDF, PNG, JPG, JPEG'}), 400

    aadhar_filename = secure_filename(f"{data['email']}_aadhar_{aadhar_file.filename}")
    dl_filename = secure_filename(f"{data['email']}_dl_{dl_file.filename}")

    aadhar_path = os.path.join(UPLOAD_FOLDER, aadhar_filename)
    dl_path = os.path.join(UPLOAD_FOLDER, dl_filename)

    aadhar_file.save(aadhar_path)
    dl_file.save(dl_path)

    new_user = User(
        role=data['role'],
        name=data['name'],
        email=data['email'],
        phone=data['phone'],
        address=data['address'],
        aadhar_path=aadhar_path, 
        dl_path=dl_path,
        verification_status='pending'
    )
    new_user.set_password(data['password'])

    try:
        db.session.add(new_user)
        db.session.commit()
        return jsonify({'message': 'User registered successfully. Pending admin approval.'}), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': 'Registration failed', 'details': str(e)}), 500

@auth_bp.route('/login', methods=['POST'])
def login():
    data = request.get_json()
    if not data or not data.get('email') or not data.get('password'):
        return jsonify({'error': 'Missing email or password'}), 400

    user = User.query.filter_by(email=data.get('email')).first()

    if user and user.check_password(data.get('password')):

        access_token = create_access_token(identity=str(user.id), additional_claims={
            'role': user.role,
            'verification_status': user.verification_status
        })
        refresh_token = create_refresh_token(identity=str(user.id))

        return jsonify({
            'message': 'Login successful',
            'access_token': access_token,
            'refresh_token': refresh_token,
            'user': {
                'id': user.id,
                'name': user.name,
                'role': user.role,
                'email': user.email,
                'verification_status': user.verification_status
            }
        }), 200

    return jsonify({'error': 'Invalid email or password'}), 401

@auth_bp.route('/reupload-documents', methods=['POST'])
@jwt_required()
def reupload_documents():
    """Allow rejected farmers to re-upload their documents and reset status to pending."""
    user_id = get_jwt_identity()
    user = User.query.get(user_id)

    if not user:
        return jsonify({'error': 'User not found'}), 404

    if user.verification_status != 'rejected':
        return jsonify({'error': 'Only rejected users can re-upload documents'}), 400

    if 'aadhar' not in request.files or 'dl' not in request.files:
        return jsonify({'error': 'Both Aadhar and DL documents are required'}), 400

    aadhar_file = request.files['aadhar']
    dl_file = request.files['dl']

    if aadhar_file.filename == '' or dl_file.filename == '':
        return jsonify({'error': 'No selected file for Aadhar or DL'}), 400

    if not (allowed_file(aadhar_file.filename) and allowed_file(dl_file.filename)):
        return jsonify({'error': 'Invalid file type. Allowed types: PDF, PNG, JPG, JPEG'}), 400

    if user.aadhar_path and os.path.exists(user.aadhar_path):
        os.remove(user.aadhar_path)
    if user.dl_path and os.path.exists(user.dl_path):
        os.remove(user.dl_path)

    aadhar_filename = secure_filename(f"{user.email}_aadhar_{aadhar_file.filename}")
    dl_filename = secure_filename(f"{user.email}_dl_{dl_file.filename}")

    aadhar_path = os.path.join(UPLOAD_FOLDER, aadhar_filename)
    dl_path = os.path.join(UPLOAD_FOLDER, dl_filename)

    aadhar_file.save(aadhar_path)
    dl_file.save(dl_path)

    user.aadhar_path = aadhar_path
    user.dl_path = dl_path
    user.verification_status = 'pending'
    user.rejection_reason = None

    try:
        db.session.commit()
        return jsonify({'message': 'Documents re-uploaded successfully. Status reset to pending.'}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': 'Failed to update documents', 'details': str(e)}), 500

@auth_bp.route('/verify-reset-user', methods=['POST'])
def verify_reset_user():
    data = request.get_json()
    email = data.get('email')
    phone = data.get('phone')

    if not email or not phone:
        return jsonify({'error': 'Email and Mobile number are required'}), 400

    user = User.query.filter_by(email=email, phone=phone).first()

    if not user:
        return jsonify({'error': 'Email and Mobile number do not match our records.'}), 401

    return jsonify({'message': 'User verified successfully. Proceed to reset password.'}), 200

@auth_bp.route('/reset-password', methods=['POST'])
def reset_password():
    data = request.get_json()
    email = data.get('email')
    phone = data.get('phone')
    new_password = data.get('new_password')

    if not all([email, phone, new_password]):
        return jsonify({'error': 'Email, phone, and new password are required'}), 400

    if len(new_password) < 6:
        return jsonify({'error': 'Password must be at least 6 characters long'}), 400

    user = User.query.filter_by(email=email, phone=phone).first()

    if not user:
         return jsonify({'error': 'Invalid request. Email and Mobile number do not match.'}), 401

    if user.role == 'admin':
        return jsonify({'error': 'Admin passwords cannot be reset here.'}), 403

    try:
        user.set_password(new_password)
        db.session.commit()
        return jsonify({'message': 'Your password has been successfully updated. Please login again.'}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': 'Failed to reset password. Please try again later.'}), 500
