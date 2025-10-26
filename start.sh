#!/bin/bash
set -e

echo "╔═══════════════════════════════════════════════════════════════════════════╗"
echo "║                    🚀 Starting DataTest Application                       ║"
echo "╚═══════════════════════════════════════════════════════════════════════════╝"
echo ""

# Check if venv exists
if [ ! -d "venv" ]; then
    echo "❌ Virtual environment not found. Running setup first..."
    ./setup.sh
fi

# Activate virtual environment
echo "📦 Activating virtual environment..."
source venv/bin/activate

# Fix bcrypt if needed and ensure admin exists
echo "🔧 Checking admin user..."
python3 << 'EOF'
try:
    from backend.core.database import SessionLocal
    from backend.models.user import User
    from backend.core.security import get_password_hash

    db = SessionLocal()
    existing_admin = db.query(User).filter(User.username == 'admin').first()
    if not existing_admin:
        admin = User(
            username='admin',
            email='admin@example.com',
            hashed_password=get_password_hash('admin123'),
            is_admin=True
        )
        db.add(admin)
        db.commit()
        print("✓ Admin user created: admin/admin123")
    else:
        print("✓ Admin user exists")
    db.close()
except Exception as e:
    print(f"Note: {e}")
EOF

# Install frontend dependencies if needed
if [ ! -d "frontend/node_modules" ]; then
    echo "📦 Installing frontend dependencies..."
    cd frontend && npm install && cd ..
fi

echo ""
echo "✅ Setup complete! Starting services..."
echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "🟢 Backend API:  http://localhost:8000"
echo "🟢 Frontend UI:  http://localhost:3000"
echo "📚 API Docs:     http://localhost:8000/docs"
echo ""
echo "👤 Login:        admin / admin123"
echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "⚠️  Press Ctrl+C to stop all services"
echo ""

# Function to cleanup on exit
cleanup() {
    echo ""
    echo ""
    echo "🛑 Stopping services..."
    kill $BACKEND_PID 2>/dev/null || true
    kill $FRONTEND_PID 2>/dev/null || true
    echo "✅ Stopped"
    exit 0
}

trap cleanup SIGINT SIGTERM

# Start backend in background
echo "🚀 Starting backend..."
cd /home/ssomar/DataTests
PYTHONPATH=/home/ssomar/DataTests:$PYTHONPATH python3 -m uvicorn backend.main:app --host 0.0.0.0 --port 8000 > backend.log 2>&1 &
BACKEND_PID=$!

# Wait for backend to start
sleep 3

# Check if backend started successfully
if ! kill -0 $BACKEND_PID 2>/dev/null; then
    echo "❌ Backend failed to start. Check backend.log for errors"
    cat backend.log
    exit 1
fi

echo "✅ Backend running (PID: $BACKEND_PID)"

# Start frontend in background
echo "🚀 Starting frontend..."
cd frontend
npm run dev > ../frontend.log 2>&1 &
FRONTEND_PID=$!
cd ..

# Wait for frontend to start
sleep 3

# Check if frontend started successfully
if ! kill -0 $FRONTEND_PID 2>/dev/null; then
    echo "❌ Frontend failed to start. Check frontend.log for errors"
    cat frontend.log
    kill $BACKEND_PID 2>/dev/null || true
    exit 1
fi

echo "✅ Frontend running (PID: $FRONTEND_PID)"
echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "🎉 Application is ready!"
echo ""
echo "   Open your browser to: http://localhost:3000"
echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "📋 Logs:"
echo "   Backend:  tail -f backend.log"
echo "   Frontend: tail -f frontend.log"
echo ""
echo "⏳ Running... (Press Ctrl+C to stop)"
echo ""

# Keep script running and show logs
tail -f backend.log frontend.log &
TAIL_PID=$!

# Wait for user interrupt
wait
