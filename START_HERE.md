# 🚀 START HERE - DataTest Quick Setup

## Welcome to DataTest!

This is a complete database consistency testing application. You're just **ONE COMMAND** away from running it!

## ⚡ Super Quick Start (1 minute)

### 1️⃣ First Time? Install python3-venv
```bash
sudo apt install python3-venv -y
```

### 2️⃣ Start Everything
```bash
./start.sh
```

This **single command** will:
- ✅ Create Python virtual environment (if needed)
- ✅ Install all dependencies (if needed)
- ✅ Initialize the database (if needed)
- ✅ Create admin user (if needed)
- ✅ Start backend server (port 8000)
- ✅ Start frontend server (port 3000)
- ✅ Show you the login URL

### 3️⃣ Open Browser
Go to: **http://localhost:3000**

Login with:
- Username: `admin`
- Password: `admin123`

**That's it! You're running!** 🎉

### 4️⃣ Stop Everything
Press `Ctrl+C` in the terminal

---

## 📝 Alternative: Step-by-Step Setup

If you prefer to run services separately:

**Setup once:**
```bash
./setup.sh
```

**Start backend (Terminal 1):**
```bash
./run_backend.sh
```

**Start frontend (Terminal 2):**
```bash
./run_frontend.sh
```

---

## 🎯 What to Do Next

### Create Your First Test

1. Click **"Create Test"** button
2. Fill in:
   - **Name**: "My First Test"
   - **SQL Query**: `SELECT 'OK' as status`
   - **Condition Type**: "Value Equals"
   - **Condition Value**: `OK`
3. Click **"Create Test"**
4. Test is auto-approved (you're admin!)
5. Click the **play button** (▶) to execute it
6. Check the **Dashboard** to see results

### Connect to Your Database

1. Stop the backend (Ctrl+C)
2. Edit `.env` file:
   ```bash
   TARGET_DB_URL=postgresql://user:password@localhost/yourdb
   ```
3. Restart the backend
4. Create tests that query your database

---

## 📚 Documentation Overview

All documentation is in the project root:

| File | What It's For | Time |
|------|---------------|------|
| **[INDEX.md](INDEX.md)** | Documentation hub & navigation | 5 min |
| **[QUICKSTART.md](QUICKSTART.md)** | Detailed setup guide | 5 min |
| **[README.md](README.md)** | Complete documentation | 15 min |
| **[EXAMPLES.md](EXAMPLES.md)** | 12 real-world examples | 20 min |
| **[PROJECT_STRUCTURE.md](PROJECT_STRUCTURE.md)** | Code architecture | 10 min |
| **[ARCHITECTURE.txt](ARCHITECTURE.txt)** | Visual diagrams | 5 min |
| **[SUMMARY.md](SUMMARY.md)** | Project overview | 10 min |

**Recommendation**: After running the app, read **INDEX.md** for guidance on what to read next.

---

## 🎓 5-Minute Tutorial

### Step 1: Login
- Go to http://localhost:3000
- Username: `admin`, Password: `admin123`

### Step 2: Create a Test
Click "Create Test" and enter:
```
Name: Check for duplicate emails
SQL Query: SELECT email, COUNT(*) as count
           FROM users
           GROUP BY email
           HAVING COUNT(*) > 1
Condition: No Rows
```

### Step 3: Execute Test
- Go to "Tests" page
- Click the ▶ button next to your test
- View results

### Step 4: Schedule It
- Edit the test
- Enable "Schedule"
- Configure when to run it
- Save changes

### Step 5: View Dashboard
- Go to Dashboard
- See execution KPIs
- View recent test runs
- Monitor success rates

**You now know the basics!** 🌟

---

## 🔧 Configuration

### Connect to Your Database

Edit `.env` file:

```bash
# For PostgreSQL
TARGET_DB_URL=postgresql://username:password@localhost/database_name

# For MySQL
TARGET_DB_URL=mysql+pymysql://username:password@localhost/database_name

# For SQLite (default)
TARGET_DB_URL=sqlite:///./your_database.db
```

### Email Notifications

Edit `.env` file:

```bash
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASSWORD=your-app-password
SMTP_FROM=your-email@gmail.com
```

For Gmail:
1. Enable 2FA: https://myaccount.google.com/security
2. Create App Password: https://myaccount.google.com/apppasswords
3. Use app password in SMTP_PASSWORD

---

## 🆘 Troubleshooting

### Backend Won't Start

**Error: "ModuleNotFoundError"**
```bash
source venv/bin/activate  # Activate virtual environment first
pip install -r requirements.txt
```

**Error: "Address already in use"**
```bash
# Kill the process using port 8000
lsof -ti:8000 | xargs kill -9
```

### Frontend Won't Start

**Error: "Cannot find module"**
```bash
cd frontend
npm install
npm run dev
```

**Error: "Port 3000 is already in use"**
```bash
# Kill the process using port 3000
lsof -ti:3000 | xargs kill -9
```

### Can't Login

**Wrong credentials:**
- Default is `admin` / `admin123`
- Username is case-sensitive

**Database not initialized:**
```bash
python3 << EOF
from backend.core.database import engine, Base
from backend.models import User, Test, TestExecution, TestResult
Base.metadata.create_all(bind=engine)
EOF
```

### Frontend Shows Error Connecting to Backend

1. Check backend is running: http://localhost:8000/health
2. Should return: `{"status":"healthy"}`
3. If not, check backend terminal for errors
4. Verify CORS settings in `backend/main.py`

---

## 📱 Access Points

After starting both backend and frontend:

| Service | URL | Purpose |
|---------|-----|---------|
| **Frontend** | http://localhost:3000 | Main application UI |
| **Backend** | http://localhost:8000 | API server |
| **API Docs** | http://localhost:8000/docs | Interactive API documentation |
| **Health Check** | http://localhost:8000/health | Verify backend is running |

---

## 🎯 Common Use Cases

### 1. Check for Data Quality Issues
```sql
SELECT * FROM customers
WHERE email IS NULL OR email = ''
OR phone IS NULL OR phone = ''
```
Condition: No Rows (expect all data complete)

### 2. Monitor Daily Activity
```sql
SELECT COUNT(*) FROM orders
WHERE DATE(created_at) = CURRENT_DATE
```
Condition: Row Count > 50 (expect minimum orders)

### 3. Find Orphaned Records
```sql
SELECT o.id FROM orders o
LEFT JOIN customers c ON o.customer_id = c.id
WHERE c.id IS NULL
```
Condition: No Rows (expect no orphans)

### 4. Verify System Health
```sql
SELECT 'OK' as status
WHERE (SELECT COUNT(*) FROM failed_jobs) < 10
```
Condition: Value Equals "OK"

**More examples**: See [EXAMPLES.md](EXAMPLES.md)

---

## 🌟 Key Features

### For Regular Users
✅ Create tests to check data consistency
✅ Schedule tests to run automatically
✅ Get email notifications on failures
✅ View test results and history
✅ Execute tests manually anytime

### For Admins
✅ Approve or reject proposed tests
✅ Archive old tests
✅ Delete tests permanently
✅ Manage users
✅ Full system access

### Technical Features
✅ JWT authentication & authorization
✅ APScheduler for background tasks
✅ Email, SQL, and webhook triggers
✅ 7 different condition types
✅ Beautiful Material-UI interface
✅ Interactive charts and KPIs
✅ Complete API documentation

---

## 💡 Pro Tips

1. **Test your SQL first**: Run queries in your database client before adding to DataTest
2. **Start simple**: Begin with basic conditions, add complexity later
3. **Use the Dashboard**: Monitor trends and success rates regularly
4. **Schedule wisely**: Don't run expensive queries too frequently
5. **Document tests**: Use clear names and descriptions
6. **Check logs**: Backend terminal shows detailed execution info

---

## 📖 Learning Path

### Beginner (Today)
- [x] Run setup.sh
- [x] Start the application
- [x] Login and explore UI
- [ ] Create your first test
- [ ] Execute it manually
- [ ] View results on dashboard

### Intermediate (This Week)
- [ ] Read [EXAMPLES.md](EXAMPLES.md)
- [ ] Connect to your database
- [ ] Create 3-5 useful tests
- [ ] Set up email notifications
- [ ] Schedule your tests

### Advanced (This Month)
- [ ] Study [PROJECT_STRUCTURE.md](PROJECT_STRUCTURE.md)
- [ ] Understand the architecture
- [ ] Customize the application
- [ ] Deploy to production
- [ ] Set up monitoring

---

## 🚀 Production Deployment

When ready for production:

1. **Read**: [README.md](README.md#production-deployment)
2. **Change**: SECRET_KEY in .env
3. **Database**: Use PostgreSQL instead of SQLite
4. **HTTPS**: Set up SSL certificates
5. **Server**: Use gunicorn for backend
6. **Monitor**: Set up logging and alerts
7. **Backup**: Regular database backups

---

## 🤝 Getting Help

1. **Read the docs**: Start with [INDEX.md](INDEX.md)
2. **Check examples**: See [EXAMPLES.md](EXAMPLES.md)
3. **API docs**: Visit http://localhost:8000/docs
4. **Check logs**: Backend terminal output
5. **Review config**: Verify .env settings

---

## ✨ What's Next?

Now that you have the app running:

1. **Explore the UI**: Click around, see what's available
2. **Read INDEX.md**: Understand the documentation structure
3. **Try examples**: Copy tests from EXAMPLES.md
4. **Customize**: Make it work for your needs
5. **Deploy**: Move to production when ready

---

## 🎉 You're Ready!

You have a fully functional database testing application!

**Quick Recap:**
- ✅ Backend running on port 8000
- ✅ Frontend running on port 3000
- ✅ Logged in as admin
- ✅ Ready to create tests

**Next Steps:**
1. Create your first test
2. Explore the dashboard
3. Read the documentation
4. Customize for your database

**Have fun testing!** 🚀

---

**Need more help?** Read [INDEX.md](INDEX.md) for complete documentation navigation.
