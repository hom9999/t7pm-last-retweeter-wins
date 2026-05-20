#!/bin/bash
# T7PM Last Retweeter Wins - Start both frontend and backend
set -e

PROJECT_DIR="/Users/hom/WorkBuddy/2026-05-20-task-7"
cd "$PROJECT_DIR"

echo "🚀 Starting T7PM Last Retweeter Wins..."
echo ""

# Check for .env file
if [ ! -f "backend/.env" ]; then
    echo "⚠️  No backend/.env file found!"
    echo "   Copy backend/.env.example to backend/.env and set your SOCIALDATA_API_KEY"
    echo "   Get a free API key at https://socialdata.tools (no credit card required)"
    echo ""
fi

# Start backend
echo "📦 Starting backend (FastAPI on port 8000)..."
cd backend
python3 -m uvicorn main:app --host 0.0.0.0 --port 8000 --reload &
BACKEND_PID=$!
cd ..

# Wait a moment for backend to initialize
sleep 2

# Start frontend
echo "🎨 Starting frontend (Vite on port 5173)..."
NODE_OPTIONS="" npx vite --host 0.0.0.0 --port 5173

# When Vite exits, also kill the backend
kill $BACKEND_PID 2>/dev/null || true
