# 🔐 Login System - Setup & Installation Guide

## 📋 Overview

Your Flood & Landslide Risk Prediction System now includes a secure JWT-based login system with React frontend integration.

## 🔧 Prerequisites

- Python 3.8+
- Node.js 16+ & npm
- SQLite3 (built into Python)

---

## 📦 Installation Steps

### Step 1: Install Backend Dependencies

Navigate to the backend directory:

```bash
cd "flood prediction project\backend"
pip install -r ..\..\requirements.txt
```

**New packages installed:**
- `PyJWT==2.8.1` - JWT token handling
- `bcrypt==4.1.1` - Password hashing
- `python-dotenv==1.0.0` - Environment variables
- `flask-cors==4.0.0` - CORS support

### Step 2: Install Frontend Dependencies

Navigate to the frontend directory:

```bash
cd "..\frontend"
npm install
```

### Step 3: Initialize Database

The database will be automatically initialized on first run. Two demo users are created:

| Username | Password |
|----------|----------|
| `demo` | `demo123` |
| `user1` | `password1` |

---

## 🚀 Running the Application

### Option 1: Development Mode (Recommended for Development)

#### Terminal 1 - Backend Flask Server

```bash
cd "flood prediction project\backend"
python app.py
```

Flask runs on: `http://localhost:5000`

#### Terminal 2 - Frontend React Development Server

```bash
cd "flood prediction project\frontend"
npm run dev
```

React runs on: `http://localhost:3000`

**Access the app:** 
- Open `http://localhost:3000` in your browser
- Login with demo credentials
- You'll be redirected to the home page

### Option 2: Production Mode

1. **Build React frontend:**
   ```bash
   cd "flood prediction project\frontend"
   npm run build
   ```

2. **Start Flask server (serves both backend API and React frontend):**
   ```bash
   cd "..\backend"
   python app.py
   ```

Access: `http://localhost:5000`

---

## 📁 File Structure

```
flood prediction project/
├── backend/
│   ├── app.py              # Main Flask app (updated with CORS & auth)
│   ├── auth.py             # JWT authentication routes
│   ├── database.py         # SQLite database & password hashing
│   ├── db.sqlite           # SQLite database (auto-created)
│   ├── .env                # Environment variables
│   ├── static/
│   │   ├── script.js       # Original JS (still works)
│   │   └── style.css       # Original CSS (still works)
│   ├── templates/
│   │   └── index.html      # Original HTML (fallback)
│   └── dist/               # React build output (production)
│
└── frontend/
    ├── src/
    │   ├── index.jsx               # React entry point
    │   ├── App.jsx                 # Main app component with routing
    │   ├── pages/
    │   │   ├── Login.jsx           # Login page
    │   │   ├── Login.css           # Login styling
    │   │   ├── Home.jsx            # Home page (original app)
    │   │   └── Home.css            # Home styling
    │   └── components/
    │       ├── LoginForm.jsx       # Login form component
    │       ├── LoginForm.css       # Form styling
    │       └── ProtectedRoute.jsx  # Route protection
    ├── index.html          # HTML template
    ├── vite.config.js      # Vite configuration
    └── package.json        # npm dependencies
```

---

## 🔐 Authentication Flow

### 1. Login Process

```
User enters credentials
        ↓
POST /api/auth/login
        ↓
Backend validates username/password
        ↓
Generate JWT token (24-hour expiry)
        ↓
Send token to frontend
        ↓
Frontend stores in localStorage (key: auth_token)
        ↓
Redirect to /home
```

### 2. Route Protection

```
User visits /
        ↓
Check auth_token in localStorage
        ↓
If exists → verify with backend (/api/auth/verify)
        ↓
If valid → show home page
If invalid → redirect to /login
```

### 3. Logout Process

```
User clicks Logout
        ↓
Remove auth_token from localStorage
        ↓
Redirect to /login
```

---

## 🗄️ Database Schema

### Users Table

```sql
CREATE TABLE users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

**Password Security:**
- Passwords are hashed using bcrypt (not stored in plain text)
- Each password has a unique salt
- Verification compares hashed passwords

---

## 🔑 API Endpoints

### Authentication Endpoints

#### 1. `/api/auth/login` (POST)

**Request:**
```json
{
    "username": "demo",
    "password": "demo123"
}
```

**Response (Success - 200):**
```json
{
    "success": true,
    "token": "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9...",
    "user": {
        "id": 1,
        "username": "demo"
    }
}
```

**Response (Failure - 401):**
```json
{
    "error": "Invalid credentials"
}
```

#### 2. `/api/auth/register` (POST)

**Request:**
```json
{
    "username": "newuser",
    "password": "password123"
}
```

**Response (Success - 201):**
```json
{
    "success": true,
    "token": "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9...",
    "user": {
        "id": 2,
        "username": "newuser"
    }
}
```

#### 3. `/api/auth/verify` (POST)

**Headers:**
```
Authorization: Bearer <token>
```

**Response (Valid - 200):**
```json
{
    "success": true,
    "user": {
        "id": 1,
        "username": "demo"
    }
}
```

**Response (Invalid - 401):**
```json
{
    "error": "Invalid or expired token"
}
```

#### 4. `/api/auth/logout` (POST)

**Response (200):**
```json
{
    "success": true,
    "message": "Logged out successfully"
}
```

---

## 🌍 CORS Configuration

Frontend and backend are on different ports during development. CORS is configured to allow:
- Frontend: `http://localhost:3000`
- Backend API: `http://localhost:5000/api`

Proxy in `vite.config.js` forwards `/api/*` to backend.

---

## 🛡️ Security Notes

1. **JWT Token:**
   - Stored in browser `localStorage`
   - 24-hour expiry
   - Changed in `.env` for production

2. **Password Hashing:**
   - Uses bcrypt with random salt
   - Never stored in plain text
   - Safe against rainbow tables

3. **CORS:**
   - Limited to API routes
   - Change origins in production

4. **Environment Variables:**
   - `.env` file for secrets
   - Never commit to version control

---

## 🐛 Troubleshooting

### Issue: "ModuleNotFoundError: No module named 'database'"

**Solution:**
Make sure you're in the correct directory:
```bash
cd "flood prediction project\backend"
python app.py
```

### Issue: "CORS error" in browser console

**Solution:**
Ensure backend is running and CORS is enabled:
```python
CORS(app, resources={r"/api/*": {"origins": "*"}})
```

### Issue: Login fails with "Invalid credentials"

**Solution:**
- Check username/password spelling
- Default demo user: `demo` / `demo123`
- Check SQLite database file exists

### Issue: React dev server won't start

**Solution:**
```bash
npm install
npm run dev
```

### Issue: "Port 3000 already in use"

**Solution:**
```bash
# Kill process on port 3000 and try again
npm run dev -- --port 3001
```

---

## 📝 Adding New Users

### Option 1: Register via Frontend

Use the login page to register a new account (if registration UI is available).

### Option 2: Add via Python Script

Create `add_user.py`:
```python
from database import create_user

username = input("Username: ")
password = input("Password: ")

if create_user(username, password):
    print(f"User '{username}' created successfully!")
else:
    print(f"User '{username}' already exists!")
```

Run:
```bash
python add_user.py
```

---

## 🎨 Customizing Login Page

Edit `frontend/src/pages/Login.jsx` and `Login.css` to customize:
- Colors
- Layout
- Branding
- Social icons

---

## 📚 Additional Resources

- Flask Documentation: https://flask.palletsprojects.com/
- React Documentation: https://react.dev/
- JWT Authentication: https://jwt.io/
- bcrypt: https://pypi.org/project/bcrypt/

---

## ✅ Checklist

- [ ] Installed Python dependencies
- [ ] Installed npm dependencies
- [ ] Backend database initialized
- [ ] Backend server running (port 5000)
- [ ] Frontend dev server running (port 3000)
- [ ] Successfully logged in with demo credentials
- [ ] Redirected to home page after login
- [ ] Existing flood prediction features working
- [ ] Logout functionality working

---

## 🎉 You're Ready!

Your Flood & Landslide Risk Prediction System now has:
✅ Secure login system with JWT
✅ Password hashing with bcrypt
✅ SQLite database
✅ React frontend
✅ CORS-enabled Flask backend
✅ Route protection
✅ Original features preserved

Start with the development commands above and enjoy! 🚀
