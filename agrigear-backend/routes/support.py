import os
from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from werkzeug.utils import secure_filename
from models import db, User, Ticket, Notification

support_bp = Blueprint('support', __name__)

ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg', 'pdf'}

def allowed_file(filename):
    return '.' in filename and \
           filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

def generate_notification(user_id, message, ticket_id=None):
    notification = Notification(
        user_id=user_id,
        message=message,
        ticket_id=ticket_id
    )
    db.session.add(notification)
    db.session.commit()

@support_bp.route('/tickets', methods=['POST'])
@jwt_required()
def create_ticket():
    current_user_id = get_jwt_identity()
    user = User.query.get(current_user_id)

    if user.role not in ['farmer', 'owner']:
        return jsonify({'error': 'Unauthorized to create support tickets'}), 403

    subject = request.form.get('subject')
    description = request.form.get('description')

    if not subject or not description:
        return jsonify({'error': 'Subject and description are required'}), 400

    attachment_path = None
    if 'attachment' in request.files:
        file = request.files['attachment']
        if file and allowed_file(file.filename):
            filename = secure_filename(file.filename)
            upload_folder = os.environ.get('UPLOAD_FOLDER', 'secure_uploads/documents')
            os.makedirs(upload_folder, exist_ok=True)

            import time
            safe_filename = f"ticket_{int(time.time())}_{filename}"
            filepath = os.path.join(upload_folder, safe_filename)
            file.save(filepath)
            attachment_path = filepath

    new_ticket = Ticket(
        user_id=current_user_id,
        subject=subject,
        description=description,
        attachment_path=attachment_path
    )
    db.session.add(new_ticket)
    db.session.commit()

    return jsonify({'message': 'Support ticket created successfully', 'ticket_id': new_ticket.id}), 201

@support_bp.route('/tickets', methods=['GET'])
@jwt_required()
def get_my_tickets():
    current_user_id = get_jwt_identity()
    user = User.query.get(current_user_id)

    if user.role not in ['farmer', 'owner']:
        return jsonify({'error': 'Unauthorized'}), 403

    tickets = Ticket.query.filter_by(user_id=current_user_id).order_by(Ticket.created_at.desc()).all()

    ticket_list = []
    for t in tickets:
        ticket_list.append({
            'id': t.id,
            'subject': t.subject,
            'description': t.description,
            'status': t.status,
            'admin_reply': t.admin_reply,
            'attachment_path': t.attachment_path,
            'created_at': t.created_at.isoformat(),
            'updated_at': t.updated_at.isoformat()
        })

    return jsonify(ticket_list), 200

@support_bp.route('/tickets/all', methods=['GET'])
@jwt_required()
def get_all_tickets():
    current_user_id = get_jwt_identity()
    admin = User.query.get(current_user_id)

    if admin.role != 'admin':
        return jsonify({'error': 'Admin access required'}), 403

    page = request.args.get('page', 1, type=int)
    per_page = request.args.get('per_page', 20, type=int)

    tickets_paginated = Ticket.query.order_by(Ticket.created_at.desc()).paginate(page=page, per_page=per_page, error_out=False)

    ticket_list = []
    for t in tickets_paginated.items:
        user = User.query.get(t.user_id)
        ticket_list.append({
            'id': t.id,
            'user_name': user.name,
            'user_role': user.role,
            'subject': t.subject,
            'description': t.description,
            'status': t.status,
            'admin_reply': t.admin_reply,
            'attachment_path': t.attachment_path,
            'created_at': t.created_at.isoformat(),
            'updated_at': t.updated_at.isoformat()
        })

    return jsonify({
        'tickets': ticket_list,
        'total': tickets_paginated.total,
        'pages': tickets_paginated.pages,
        'current_page': page
    }), 200

@support_bp.route('/tickets/<int:ticket_id>/reply', methods=['PUT'])
@jwt_required()
def admin_reply_ticket(ticket_id):
    current_user_id = get_jwt_identity()
    admin = User.query.get(current_user_id)

    if admin.role != 'admin':
        return jsonify({'error': 'Admin access required'}), 403

    data = request.get_json()
    new_status = data.get('status')
    reply_text = data.get('reply')

    if not new_status or new_status not in ['open', 'in_progress', 'resolved']:
        return jsonify({'error': 'Valid status (open, in_progress, resolved) is required'}), 400

    ticket = Ticket.query.get_or_404(ticket_id)

    ticket.status = new_status
    if reply_text:
        ticket.admin_reply = reply_text

        snippet = (reply_text[:47] + '...') if len(reply_text) > 50 else reply_text
        notification_msg = f"Admin replied to your ticket #{ticket.id}: {snippet}"
        generate_notification(ticket.user_id, notification_msg, ticket.id)
    elif new_status != ticket.status: 
        notification_msg = f"Your ticket #{ticket.id} status was changed to {new_status.replace('_', ' ').title()}"
        generate_notification(ticket.user_id, notification_msg, ticket.id)

    db.session.commit()
    return jsonify({'message': 'Ticket updated successfully'}), 200

@support_bp.route('/notifications', methods=['GET'])
@jwt_required()
def get_my_notifications():
    current_user_id = get_jwt_identity()

    notifications = Notification.query.filter_by(user_id=current_user_id).order_by(Notification.created_at.desc()).all()

    notif_list = []
    for n in notifications:
        notif_list.append({
            'id': n.id,
            'message': n.message,
            'ticket_id': n.ticket_id,
            'is_read': n.is_read,
            'created_at': n.created_at.isoformat()
        })

    return jsonify(notif_list), 200

@support_bp.route('/notifications/<int:notif_id>/read', methods=['PUT'])
@jwt_required()
def mark_notification_read(notif_id):
    current_user_id = get_jwt_identity()

    notification = Notification.query.filter_by(id=notif_id, user_id=current_user_id).first()
    if not notification:
        return jsonify({'error': 'Notification not found'}), 404

    notification.is_read = True
    db.session.commit()

    return jsonify({'message': 'Notification marked as read'}), 200
