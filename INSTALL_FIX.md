# Installation Fix Guide

## Issue 1: Python venv not available

**Error:** `ensurepip is not available`

**Solution:**

## Issue 2: bcrypt compatibility error

**Error:** `error reading bcrypt version` or `password cannot be longer than 72 bytes`

**Quick Fix:** Run this command:
```bash
./fix_bcrypt.sh
```

This will fix the bcrypt version and create the admin user.

---

## Complete Setup Solution

Run these commands in your terminal:

### Step 1: Install python3-venv (requires sudo)

```bash
sudo apt update
sudo apt install python3-venv -y
```

You'll be prompted for your password. This is normal and required.

### Step 2: Run the setup script again

```bash
./setup.sh
```

This will now work properly!

---

## Alternative: Manual Setup (if setup.sh still has issues)

If the automated setup still doesn't work, here's the manual process:

### 1. Create virtual environment
```bash
python3 -m venv venv
```

### 2. Activate virtual environment
```bash
source venv/bin/activate
```

### 3. Upgrade pip
```bash
pip install --upgrade pip
```

### 4. Install Python dependencies
```bash
pip install -r requirements.txt
```

### 5. Copy environment file
```bash
cp .env.example .env
```

### 6. Initialize database
```bash
python3 << 'EOF'
from backend.core.database import engine, Base
from backend.models import User, Test, TestExecution, TestResult

# Create tables
Base.metadata.create_all(bind=engine)
print("✓ Database tables created")
EOF
```

### 7. Create admin user
```bash
python3 << 'EOF'
from backend.core.database import SessionLocal
from backend.models.user import User
from backend.core.security import get_password_hash

db = SessionLocal()

# Check if admin exists
existing_admin = db.query(User).filter(User.username == 'admin').first()
if existing_admin:
    print("✓ Admin user already exists")
else:
    admin = User(
        username='admin',
        email='admin@example.com',
        hashed_password=get_password_hash('admin123'),
        is_admin=True
    )
    db.add(admin)
    db.commit()
    print("✓ Admin user created")
    print("  Username: admin")
    print("  Password: admin123")

db.close()
EOF
```

### 8. Install frontend dependencies
```bash
cd frontend
npm install
cd ..
```

### 9. Done! Now run the application

**Terminal 1 (Backend):**
```bash
source venv/bin/activate
python backend/main.py
```

**Terminal 2 (Frontend):**
```bash
cd frontend
npm run dev
```

---

## Quick Summary

**TL;DR - Just run these:**

```bash
# Install venv
sudo apt update && sudo apt install python3-venv -y

# Run setup
./setup.sh

# Start backend (terminal 1)
./run_backend.sh

# Start frontend (terminal 2)
./run_frontend.sh
```

Then open: http://localhost:3000

---

## Verification

After setup, verify everything is working:

```bash
# Check virtual environment
ls venv/bin/python3  # Should exist

# Check Python packages
source venv/bin/activate
pip list | grep fastapi  # Should show FastAPI

# Check frontend dependencies
ls frontend/node_modules  # Should have many folders
```

---

## Still Having Issues?

### Error: "python3: command not found"
```bash
sudo apt install python3
```

### Error: "npm: command not found"
```bash
# Install Node.js and npm
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install nodejs -y
```

### Error: "Permission denied" when running scripts
```bash
chmod +x setup.sh run_backend.sh run_frontend.sh
```

### Port already in use
```bash
# Kill process on port 8000
lsof -ti:8000 | xargs kill -9

# Kill process on port 3000
lsof -ti:3000 | xargs kill -9
```

---

## Getting Help

If you continue to have issues:

1. Check your Python version: `python3 --version` (need 3.9+)
2. Check your Node version: `node --version` (need 16+)
3. Make sure you're in the DataTests directory: `pwd`
4. Check file permissions: `ls -la setup.sh`

---

## Next Steps After Installation

Once everything is installed and running:

1. Open http://localhost:3000
2. Login: admin / admin123
3. Read [START_HERE.md](START_HERE.md)
4. Create your first test!

Good luck! 🚀
