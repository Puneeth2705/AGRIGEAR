"""Setup script: create tables and seed the admin user."""
import os
from app import create_app
from models import db, User

app = create_app()

with app.app_context():
    db.create_all()
    print("Tables created successfully.")

    admin = User.query.filter_by(email='admin@agrigear.com').first()
    if not admin:
        new_admin = User(
            role='admin', name='Super Admin', email='admin@agrigear.com',
            phone='0000000000', address='Agrigear HQ',
            aadhar_path='none', dl_path='none', verification_status='approved'
        )
        new_admin.set_password(os.environ['ADMIN_PASSWORD'])
        db.session.add(new_admin)
        print("Created admin: admin@agrigear.com")
    else:
        print("Admin already exists")

    if os.environ.get('SEED_TEST_USERS') == '1':
        farmer = User.query.filter_by(email='farmer@test.com').first()
        if not farmer:
            new_farmer = User(
                role='farmer', name='Test Farmer', email='farmer@test.com',
                phone='1234567890', address='456 Testing St',
                aadhar_path='none', dl_path='none', verification_status='approved'
            )
            new_farmer.set_password('password123')
            db.session.add(new_farmer)
            print("Created test farmer: farmer@test.com / password123")

        owner = User.query.filter_by(email='owner@test.com').first()
        if not owner:
            new_owner = User(
                role='owner', name='Test Owner', email='owner@test.com',
                phone='9876543210', address='123 Test Farm',
                aadhar_path='none', dl_path='none', verification_status='approved'
            )
            new_owner.set_password('password123')
            db.session.add(new_owner)
            print("Created test owner: owner@test.com / password123")

    db.session.commit()

    print(f"\nTotal users: {User.query.count()}")
    for u in User.query.all():
        print(f"  {u.email} | role={u.role} | status={u.verification_status}")
    print("\nSetup complete!")
