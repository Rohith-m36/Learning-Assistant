#!/bin/bash

echo "Starting Personal Learning Assistant Development Environment..."
echo

# Function to check if a command exists
command_exists() {
    command -v "$1" >/dev/null 2>&1
}

# Check if Python is installed
if ! command_exists python && ! command_exists python3; then
    echo "Error: Python is not installed or not in PATH"
    exit 1
fi

# Check if Node.js is installed
if ! command_exists node; then
    echo "Error: Node.js is not installed or not in PATH"
    exit 1
fi

# Check if npm is installed
if ! command_exists npm; then
    echo "Error: npm is not installed or not in PATH"
    exit 1
fi

echo "Starting Backend Server..."
cd backend
if [ -f "venv/bin/activate" ]; then
    source venv/bin/activate
fi

# Use python3 if available, otherwise python
if command_exists python3; then
    python3 main.py &
else
    python main.py &
fi

BACKEND_PID=$!
cd ..

echo "Waiting for backend to start..."
sleep 3

echo "Starting Frontend Development Server..."
cd frontend
npm run dev &
FRONTEND_PID=$!
cd ..

echo
echo "Both servers are starting..."
echo "Backend: http://localhost:8000"
echo "Frontend: http://localhost:5173"
echo
echo "Press Ctrl+C to stop both servers..."

# Function to cleanup processes
cleanup() {
    echo
    echo "Stopping servers..."
    kill $BACKEND_PID 2>/dev/null
    kill $FRONTEND_PID 2>/dev/null
    exit 0
}

# Set trap to cleanup on script exit
trap cleanup INT TERM

# Wait for processes
wait
