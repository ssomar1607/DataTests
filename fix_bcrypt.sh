#!/bin/bash
set -e

echo "Fixing bcrypt compatibility issue..."
echo ""

# Activate virtual environment
source venv/bin/activate

# Uninstall old bcrypt
echo "Uninstalling old bcrypt..."
pip uninstall -y bcrypt passlib 2>/dev/null || true

# Install correct versions
echo "Installing correct versions..."
pip install bcrypt==4.0.1
pip install passlib==1.7.4

echo ""
echo "✓ Fixed! Now creating admin user..."
echo ""

# Create admin user
python3 << 'EOF'
from backend.core.database import SessionLocal
from backend.models.user import User
from backend.core.security import get_password_hash

db = SessionLocal()

# Check if admin exists
existing_admin = db.query(User).filter(User.username == 'admin').first()
if existing_admin:
    print("✓ Admin user already exists!")
    print("  Username: admin")
    print("  Password: admin123")
else:
    admin = User(
        username='admin',
        email='admin@example.com',
        hashed_password=get_password_hash('admin123'),
        is_admin=True
    )
    db.add(admin)
    db.commit()
    print("✓ Admin user created successfully!")
    print("  Username: admin")
    print("  Password: admin123")

db.close()
EOF

echo ""
echo "✓ All done! You can now run the application."
echo ""
echo "Start backend: ./run_backend.sh"
echo "Start frontend: ./run_frontend.sh"
