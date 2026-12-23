from flask import Blueprint, request, jsonify, send_from_directory
from models import db, User
from flask_jwt_extended import jwt_required, get_jwt_identity
import os
from werkzeug.utils import secure_filename

user_bp = Blueprint('user', __name__)

PROFILE_PHOTO_FOLDER = os.environ.get('PROFILE_PHOTO_FOLDER', 'secure_uploads/profile_photos')
os.makedirs(PROFILE_PHOTO_FOLDER, exist_ok=True)
ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg'}

def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

@user_bp.route('/profile', methods=['GET'])
@jwt_required()
def get_profile():
    user_id = get_jwt_identity()
    user = User.query.get(user_id)
    if not user:
        return jsonify({'error': 'User not found'}), 404
    profile_photo_url = None
    if user.profile_photo:
        profile_photo_url = request.host_url + 'api/user/profile-photo/' + os.path.basename(user.profile_photo)

    aadhar_url = None
    if user.aadhar_path and user.aadhar_path != 'none':
        aadhar_url = '/api/admin/documents/' + os.path.basename(user.aadhar_path)

    dl_url = None
    if user.dl_path and user.dl_path != 'none':
        dl_url = '/api/admin/documents/' + os.path.basename(user.dl_path)

    return jsonify({
        'name': user.name,
        'email': user.email,
        'phone': user.phone,
        'address': user.address,
        'role': user.role,
        'verification_status': user.verification_status,
        'rejection_reason': user.rejection_reason,
        'profile_photo_url': profile_photo_url,
        'aadhar_url': aadhar_url,
        'dl_url': dl_url
    }), 200

@user_bp.route('/profile', methods=['PUT'])
@jwt_required()
def update_profile():
    user_id = get_jwt_identity()
    user = User.query.get(user_id)

    if not user:
        return jsonify({'error': 'User not found'}), 404

    if request.is_json:
        data = request.get_json()
    else:
        data = request.form

    if 'name' in data:
        user.name = data['name']
    if 'email' in data:
         existing_user = User.query.filter_by(email=data['email']).first()
         if existing_user and str(existing_user.id) != str(user_id):
              return jsonify({'error': 'Email already in use'}), 400
         user.email = data['email']

    if 'profile_photo' in request.files:
        photo = request.files['profile_photo']
        if photo and photo.filename != '':
            if allowed_file(photo.filename):
                filename = secure_filename(f"{user_id}_profile_{photo.filename}")
                filepath = os.path.join(PROFILE_PHOTO_FOLDER, filename)

                if user.profile_photo and os.path.exists(user.profile_photo):
                    try:
                        os.remove(user.profile_photo)
                    except OSError:
                        pass

                photo.save(filepath)
                user.profile_photo = filepath
            else:
                 return jsonify({'error': 'Invalid file type. Only JPG, JPEG, and PNG are allowed.'}), 400

    try:
        db.session.commit()

        profile_photo_url = None
        if user.profile_photo:
             profile_photo_url = request.host_url + 'api/user/profile-photo/' + os.path.basename(user.profile_photo)

        return jsonify({
            'message': 'Profile updated successfully',
            'user': {
                'name': user.name,
                'email': user.email,
                'profile_photo_url': profile_photo_url
            }
        }), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': 'Failed to update profile', 'details': str(e)}), 500

@user_bp.route('/profile-photo/<filename>', methods=['GET'])
def get_profile_photo(filename):
    """Serve profile photos openly (or could require auth depending on privacy needs)"""
    return send_from_directory(os.path.abspath(PROFILE_PHOTO_FOLDER), filename)

@user_bp.route('/change-password', methods=['POST'])
@jwt_required()
def change_password():
    user_id = get_jwt_identity()
    user = User.query.get(user_id)

    if not user:
         return jsonify({'error': 'User not found'}), 404

    data = request.get_json()
    current_password = data.get('current_password')
    new_password = data.get('new_password')
    confirm_password = data.get('confirm_password')

    if not all([current_password, new_password, confirm_password]):
        return jsonify({'error': 'All fields are required.'}), 400

    if new_password != confirm_password:
        return jsonify({'error': 'New passwords do not match.'}), 400

    if len(new_password) < 6:
        return jsonify({'error': 'Password must be at least 6 characters.'}), 400

    if not user.check_password(current_password):
         return jsonify({'error': 'Invalid current password.'}), 400

    try:
        user.set_password(new_password)
        db.session.commit()
        return jsonify({'message': 'Password updated successfully.'}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': 'Failed to update password.'}), 500
