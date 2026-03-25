#!/bin/bash

# ================================
# Login System Setup Script
# ================================

echo ""
echo "======================================"
echo "  Login System Setup & Installation"
echo "======================================"
echo ""

# Step 1: Install Backend Dependencies
echo "[1/3] Installing backend dependencies..."
cd "flood prediction project/backend"
pip install -r ../../requirements.txt
if [ $? -ne 0 ]; then
    echo "Error installing backend dependencies!"
    exit 1
fi

# Step 2: Initialize Database
echo ""
echo "[2/3] Initializing database..."
python -c "from database import init_db, create_demo_users; init_db(); create_demo_users(); print('Database initialized successfully!')"
if [ $? -ne 0 ]; then
    echo "Error initializing database!"
    exit 1
fi

# Step 3: Install Frontend Dependencies
echo ""
echo "[3/3] Installing frontend dependencies..."
cd ../frontend
echo "Please wait, this may take a few minutes..."
npm install
if [ $? -ne 0 ]; then
    echo "Error installing frontend dependencies!"
    exit 1
fi

echo ""
echo "======================================"
echo "  Setup Complete!"
echo "======================================"
echo ""
echo "To start the application:"
echo ""
echo "1. Backend (Terminal 1):"
echo "   cd 'flood prediction project/backend'"
echo "   python app.py"
echo ""
echo "2. Frontend (Terminal 2):"
echo "   cd 'flood prediction project/frontend'"
echo "   npm run dev"
echo ""
echo "Then open: http://localhost:3000"
echo ""
echo "Default login credentials:"
echo "   Username: demo"
echo "   Password: demo123"
echo ""
