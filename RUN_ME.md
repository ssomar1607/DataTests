# 🚀 ONE COMMAND TO START EVERYTHING

## Quick Start

Just run this single command:

```bash
./start.sh
```

That's it! This will:
- ✅ Check and fix the setup
- ✅ Create admin user if needed
- ✅ Install dependencies if needed
- ✅ Start backend (port 8000)
- ✅ Start frontend (port 3000)
- ✅ Show you the login URL

## What You'll See

```
🟢 Backend API:  http://localhost:8000
🟢 Frontend UI:  http://localhost:3000
📚 API Docs:     http://localhost:8000/docs

👤 Login:        admin / admin123
```

## How to Use

1. **Start the app:**
   ```bash
   ./start.sh
   ```

2. **Open browser:**
   Go to http://localhost:3000

3. **Login:**
   - Username: `admin`
   - Password: `admin123`

4. **Stop the app:**
   Press `Ctrl+C` in the terminal

## First Time Setup

If this is your first time, you may need to install python3-venv:

```bash
sudo apt install python3-venv -y
```

Then run:
```bash
./start.sh
```

## Troubleshooting

**Port already in use:**
```bash
# Kill processes on ports 8000 and 3000
lsof -ti:8000 | xargs kill -9
lsof -ti:3000 | xargs kill -9
```

**Permission denied:**
```bash
chmod +x start.sh
```

**View logs while running:**
```bash
# In another terminal
tail -f backend.log
tail -f frontend.log
```

## That's All!

One command: `./start.sh`

Everything else is automatic! 🎉
