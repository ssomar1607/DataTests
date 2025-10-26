# Quick Start Guide

Get DataTest up and running in 5 minutes!

## Automated Setup (Recommended)

```bash
# Run the setup script
./setup.sh
```

This will:
- Create Python virtual environment
- Install all dependencies
- Initialize database
- Create admin user (admin/admin123)
- Install frontend dependencies

## Manual Setup

### Backend

```bash
# Create virtual environment
python3 -m venv venv
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Copy environment file
cp .env.example .env

# Initialize database and create admin user
python3 << EOF
from backend.core.database import engine, Base, SessionLocal
from backend.models import User, Test, TestExecution, TestResult
from backend.core.security import get_password_hash

# Create tables
Base.metadata.create_all(bind=engine)

# Create admin
db = SessionLocal()
admin = User(
    username='admin',
    email='admin@example.com',
    hashed_password=get_password_hash('admin123'),
    is_admin=True
)
db.add(admin)
db.commit()
db.close()
EOF
```

### Frontend

```bash
cd frontend
npm install
cd ..
```

## Running the Application

### Option 1: Use the run scripts

**Terminal 1 (Backend):**
```bash
./run_backend.sh
```

**Terminal 2 (Frontend):**
```bash
./run_frontend.sh
```

### Option 2: Manual start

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

## Access the Application

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:8000
- **API Documentation**: http://localhost:8000/docs

**Default Login:**
- Username: `admin`
- Password: `admin123`

## First Steps

### 1. Login
Navigate to http://localhost:3000 and login with admin credentials.

### 2. Create Your First Test

Click "Create Test" and enter:

**Name:** "Test Database Connection"

**SQL Query:**
```sql
SELECT 'OK' as status
```

**Condition:** Select "Value Equals"

**Condition Value:** `OK`

**Submit** and it will be auto-approved (you're admin).

### 3. Execute the Test

- Go to "Tests" page
- Click the play button (▶) next to your test
- View results on the Dashboard

### 4. Create a Scheduled Test

Create another test with:

**Name:** "Daily Health Check"

**SQL Query:**
```sql
SELECT COUNT(*) as count FROM sqlite_master WHERE type='table'
```

**Condition:** "Row Count Greater Than"

**Condition Value:** `0`

**Schedule:** Enable scheduling

The test will run automatically according to the schedule!

## Configuration

### Connect to Your Database

Edit `.env` file:

```bash
# For PostgreSQL
TARGET_DB_URL=postgresql://user:password@localhost/yourdatabase

# For MySQL
TARGET_DB_URL=mysql+pymysql://user:password@localhost/yourdatabase

# For SQLite (testing)
TARGET_DB_URL=sqlite:///./your_database.db
```

Restart the backend after changing configuration.

### Email Notifications

Edit `.env` file:

```bash
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASSWORD=your-app-password
SMTP_FROM=your-email@gmail.com
```

For Gmail, you need an [App Password](https://support.google.com/accounts/answer/185833).

## Common Issues

**"Module not found" error:**
```bash
source venv/bin/activate  # Activate virtual environment first
pip install -r requirements.txt
```

**Frontend won't connect to backend:**
- Make sure backend is running (http://localhost:8000/health should return OK)
- Check browser console for errors

**Can't login:**
- Verify admin user was created
- Check username/password (default: admin/admin123)
- Clear browser cache and cookies

**Tests not scheduling:**
- Ensure test status is "approved"
- Check "schedule_enabled" is true
- Verify backend logs for scheduler errors

## Next Steps

- Read [README.md](README.md) for detailed documentation
- Check [EXAMPLES.md](EXAMPLES.md) for real-world test examples
- Explore the API at http://localhost:8000/docs
- Create tests for your database!

## Need Help?

- Check logs: Backend terminal output
- API docs: http://localhost:8000/docs
- Read full documentation: README.md
- Examples: EXAMPLES.md

## Production Deployment

For production use:

1. Change `SECRET_KEY` in `.env`
2. Use PostgreSQL/MySQL instead of SQLite
3. Configure proper SMTP settings
4. Use production WSGI server (gunicorn)
5. Set up reverse proxy (nginx)
6. Enable HTTPS
7. Set up monitoring and backups

See README.md for detailed production deployment guide.
