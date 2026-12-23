import os
from flask import Flask, jsonify, send_from_directory, abort
from flask_cors import CORS
from flask_jwt_extended import JWTManager
from flask_limiter import Limiter
from flask_limiter.util import get_remote_address
from models import db, bcrypt
from config import Config
from werkzeug.exceptions import HTTPException

def create_app():
    app = Flask(__name__)
    app.config.from_object(Config)

    CORS(app, supports_credentials=True) 
    db.init_app(app)
    bcrypt.init_app(app)
    jwt = JWTManager(app)

    limiter = Limiter(
        get_remote_address,
        app=app,
        default_limits=["1000 per day", "500 per hour"],
        storage_uri="memory://" 
    )

    with app.app_context():
        db.create_all()

    @app.route('/health', methods=['GET'])
    def health_check():
        return {'status': 'healthy'}, 200

    @app.errorhandler(Exception)
    def handle_exception(e):
        if isinstance(e, HTTPException):
            return jsonify({'error': e.description}), e.code

        app.logger.exception('Unhandled application error')
        return jsonify({'error': 'Internal server error'}), 500

    from routes.auth import auth_bp
    from routes.user import user_bp
    from routes.equipment import equipment_bp
    from routes.admin import admin_bp
    from routes.booking import booking_bp
    from routes.support import support_bp

    app.register_blueprint(auth_bp, url_prefix='/api/auth')
    app.register_blueprint(user_bp, url_prefix='/api/user')
    app.register_blueprint(equipment_bp, url_prefix='/api/equipment')
    app.register_blueprint(admin_bp, url_prefix='/api/admin')
    app.register_blueprint(booking_bp, url_prefix='/api/booking')
    app.register_blueprint(support_bp, url_prefix='/api/support')

    dist = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'agrigear-frontend', 'dist')

    @app.route('/', defaults={'path': ''})
    @app.route('/<path:path>')
    @limiter.exempt
    def frontend(path):
        if path.startswith('api/'):
            abort(404)
        if path and os.path.isfile(os.path.join(dist, path)):
            return send_from_directory(dist, path)
        return send_from_directory(dist, 'index.html')

    return app

if __name__ == '__main__':
    app = create_app()
    app.run(debug=True, port=5000)
