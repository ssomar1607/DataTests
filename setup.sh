#!/bin/bash
set -e

echo "=== DataTest Setup Script ==="
echo ""

# Check Python version
echo "Checking Python version..."
python_version=$(python3 --version 2>&1 | awk '{print $2}')
echo "Python version: $python_version"

# Create virtual environment
echo ""
echo "Creating virtual environment..."
python3 -m venv venv

# Activate virtual environment
echo "Activating virtual environment..."
source venv/bin/activate

# Install backend dependencies
echo ""
echo "Installing backend dependencies..."
pip install --upgrade pip
pip install -r requirements.txt

# Copy environment file
if [ ! -f .env ]; then
    echo ""
    echo "Creating .env file from template..."
    cp .env.example .env
    echo "Please edit .env file with your configuration!"
else
    echo ""
    echo ".env file already exists, skipping..."
fi

# Initialize database
echo ""
echo "Initializing database..."
python3 << EOF
from backend.core.database import engine, Base
from backend.models import User, Test, TestExecution, TestResult
Base.metadata.create_all(bind=engine)
print("Database tables created successfully!")
EOF

# Create admin user
echo ""
echo "Creating admin user..."
python3 << EOF
from backend.core.database import SessionLocal
from backend.models.user import User
from backend.core.security import get_password_hash

db = SessionLocal()

# Check if admin exists
existing_admin = db.query(User).filter(User.username == 'admin').first()
if existing_admin:
    print("Admin user already exists!")
else:
    admin = User(
        username='admin',
        email='admin@example.com',
        hashed_password=get_password_hash('admin123'),
        is_admin=True
    )
    db.add(admin)
    db.commit()
    print("Admin user created successfully!")
    print("Username: admin")
    print("Password: admin123")
    print("Please change the password after first login!")

db.close()
EOF

# Install frontend dependencies
echo ""
echo "Installing frontend dependencies..."
cd frontend
npm install
cd ..

echo ""
echo "=== Setup Complete! ==="
echo ""
echo "To start the application:"
echo ""
echo "1. Start the backend (in terminal 1):"
echo "   source venv/bin/activate"
echo "   python backend/main.py"
echo ""
echo "2. Start the frontend (in terminal 2):"
echo "   cd frontend"
echo "   npm run dev"
echo ""
echo "3. Access the application:"
echo "   Frontend: http://localhost:3000"
echo "   Backend API: http://localhost:8000"
echo "   API Docs: http://localhost:8000/docs"
echo ""
echo "4. Login with:"
echo "   Username: admin"
echo "   Password: admin123"
echo ""
echo "Don't forget to configure .env file with your settings!"
