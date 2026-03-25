# 🚀 Quick Start Guide - Login System

## ⚡ 5-Minute Setup

### For Windows Users

1. **Run setup script:**
   ```bash
   setup.bat
   ```

2. **In Terminal 1 - Start Backend:**
   ```bash
   cd "flood prediction project\backend"
   python app.py
   ```
   You should see: `Running on http://localhost:5000`

3. **In Terminal 2 - Start Frontend:**
   ```bash
   cd "flood prediction project\frontend"
   npm run dev
   ```
   You should see: `http://localhost:3000`

4. **Open your browser:**
   - Go to `http://localhost:3000`
   - Login with:
     - Username: `demo`
     - Password: `demo123`

---

### For Mac/Linux Users

1. **Run setup script:**
   ```bash
   chmod +x setup.sh
   ./setup.sh
   ```

2. **In Terminal 1 - Start Backend:**
   ```bash
   cd "flood prediction project/backend"
   python app.py
   ```

3. **In Terminal 2 - Start Frontend:**
   ```bash
   cd "flood prediction project/frontend"
   npm run dev
   ```

4. **Open browser:**
   - Go to `http://localhost:3000`
   - Login: `demo` / `demo123`

---

## 🎯 What You'll See

### 1. Login Page (First)
- Modern login form with glassmorphism design
- Username & password fields
- "Remember Me" checkbox
- "Sign in" button

### 2. Home Page (After Login)
- Your existing flood prediction system
- User profile in top-right
- Logout button
- All original features preserved

---

## 🔑 Demo Credentials

```
Username: demo
Password: demo123

OR

Username: user1
Password: password1
```

---

## 📝 Create New User

### Option 1: Via Python
```bash
cd "flood prediction project\backend"
python
```

```python
from database import create_user
create_user("myusername", "mypassword")
```

### Option 2: Manual SQL
```bash
sqlite3 db.sqlite
INSERT INTO users (username, password) VALUES ...
```

---

## 🛠️ Troubleshooting

### Port Already in Use?
```bash
# Backend on different port
python app.py --port 5001

# Frontend on different port
npm run dev -- --port 3001
```

### npm not found?
```bash
# Install Node.js from: https://nodejs.org/
node --version
npm --version
```

### Python errors?
```bash
# Update pip
python -m pip install --upgrade pip

# Reinstall dependencies
pip install -r requirements.txt --force-reinstall
```

---

## 📂 File Locations

- **Backend**: `flood prediction project/backend/`
- **Frontend**: `flood prediction project/frontend/`
- **Database**: `flood prediction project/backend/db.sqlite`
- **Login Guide**: `LOGIN_SYSTEM_GUIDE.md`

---

## ✨ Features

✅ JWT-based authentication
✅ Bcrypt password hashing
✅ SQLite database
✅ React SPA frontend
✅ Protected routes
✅ Responsive design
✅ Original app features preserved
✅ CORS-enabled API

---

## 📞 Need Help?

1. Check `LOGIN_SYSTEM_GUIDE.md` for detailed documentation
2. Verify both servers are running (ports 3000 & 5000)
3. Clear browser cache/localStorage if issues persist
4. Check browser console for error messages

---

## 🎉 You're Good to Go!

Questions? Check the detailed guide: `LOGIN_SYSTEM_GUIDE.md`
