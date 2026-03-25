# 🚀 How to Run BOTH Frontend & Backend - Simple Guide

## ✅ Quick Overview

You need **2 separate terminal windows** running at the same time:
- **Terminal 1:** Backend (Flask) on port 5000
- **Terminal 2:** Frontend (React) on port 3000

---

## 📋 STEP-BY-STEP INSTRUCTIONS

### **TERMINAL 1 - Backend Server**

Open **PowerShell/Command Prompt** and run:

```bash
cd "c:\Users\siri4\Desktop\final year project\final-year-project"
cd "flood prediction project\backend"
python app.py
```

**Expected Output:**
```
 * Serving Flask app 'app'
 * Debug mode: on
 * Running on http://127.0.0.1:5000
 * Debugger is active!
```

**✅ Keep this terminal OPEN and running**

---

### **TERMINAL 2 - Frontend Server**

Open a **NEW PowerShell/Command Prompt** window and run:

```bash
cd "c:\Users\siri4\Desktop\final year project\final-year-project"
cd "flood prediction project\frontend"
npm run dev
```

**Expected Output:**
```
VITE v5.4.21 ready in XXX ms

➜  Local:   http://localhost:3000/
➜  Network: use --host to expose
```

**✅ Keep this terminal OPEN and running**

---

## 📊 Your Two Terminals Should Look Like This

```
TERMINAL 1 (Backend)              │  TERMINAL 2 (Frontend)
─────────────────────────────────│──────────────────────────
> cd backend; python app.py       │  > cd frontend; npm run dev
                                  │
* Running on http://127.0.0.1:5000│  ➜ Local: http://localhost:3000/
* Debug mode: on                  │  ➜ Press h + enter for help
* Debugger is active!             │
(Keep open)                       │  (Keep open)
```

---

## 🎯 After Both Are Running

1. **Open your browser**
2. **Go to:** http://localhost:3000
3. **You should see:** Login page
4. **Login with:**
   - Username: `demo`
   - Password: `demo123`
5. **See home page** with flood prediction map

---

## ❌ Common Mistakes to AVOID

### ❌ Don't do this:
```bash
# WRONG: Running both in same terminal
cd backend; python app.py
cd ..; cd frontend; npm run dev  # This won't work - backend already running!
```

### ✅ Do this instead:
```bash
# CORRECT: Use 2 separate terminals
# Terminal 1: python app.py
# Terminal 2: npm run dev  (in different window)
```

---

## 🔧 Troubleshooting

### Problem: Backend won't start

**Solution:**
```bash
cd "flood prediction project\backend"
python app.py
```

If error occurs, check:
```bash
python --version        # Should be 3.14.x
pip list                # Check Flask, PyJWT, bcrypt installed
```

### Problem: Frontend won't start

**Solution:**
```bash
cd "flood prediction project\frontend"
npm install             # Install dependencies
npm run dev             # Start server
```

If error occurs, check:
```bash
node --version          # Should be v24.x or higher
npm --version           # Should be 11.x or higher
```

### Problem: Can't connect to http://localhost:3000

**Solution:**
- Make sure both terminals are running
- Wait 5 seconds after "npm run dev" shows output
- Try refreshing browser (Ctrl+R)
- Check if port 3000 is being used: `netstat -ano | findstr :3000`

### Problem: Message says "ERR_CONNECTION_REFUSED"

**Solution:**
- Backend might not be running on port 5000
- Check Terminal 1 is still open
- Check it shows "Running on http://127.0.0.1:5000"

---

## 📱 Complete Setup Flow

```
1. Open Terminal 1
   ↓
2. cd "flood prediction project\backend"
   ↓
3. python app.py
   ↓
   ✅ Backend running on port 5000
   
   
4. Open Terminal 2 (NEW WINDOW)
   ↓
5. cd "flood prediction project\frontend"
   ↓
6. npm run dev
   ↓
   ✅ Frontend running on port 3000
   
   
7. Both terminals open and running:
   Terminal 1: Flask backend ✅
   Terminal 2: React frontend ✅
   
   
8. Open browser → http://localhost:3000
   ↓
   ✅ Login page appears
   ↓
9. Enter: demo / demo123
   ↓
   ✅ Home page with flood prediction map
```

---

## 🛑 When Done

To **stop both servers**, press `CTRL+C` in each terminal:

**Terminal 1:**
```
^C (press Ctrl+C)
Shutdown complete!
```

**Terminal 2:**
```
^C (press Ctrl+C)
Shutdown complete!
```

---

## 🎯 Summary - 3 Simple Commands

### Command 1 (Terminal 1):
```bash
cd "c:\Users\siri4\Desktop\final year project\final-year-project\flood prediction project\backend"
python app.py
```

### Command 2 (Terminal 2 - NEW WINDOW):
```bash
cd "c:\Users\siri4\Desktop\final year project\final-year-project\flood prediction project\frontend"
npm run dev
```

### Command 3 (Browser):
```
Open: http://localhost:3000
Login: demo / demo123
```

---

## ✨ Features Available

After login, you can:
- ✅ See flood risk map
- ✅ Search locations
- ✅ Get predictions
- ✅ View results
- ✅ Logout button
- ✅ Login again

---

## 📊 Architecture

```
Your Computer
├─ Terminal 1: Flask Backend (port 5000)
│  ├─ Handles API requests
│  ├─ JWT authentication
│  ├─ Database (SQLite)
│  └─ Flood prediction logic
│
└─ Terminal 2: React Frontend (port 3000)
   ├─ Login page
   ├─ Home page
   ├─ Protected routes
   └─ Communicates with port 5000 API
```

---

## ✅ Ready?

**Just follow the 2 commands above and open http://localhost:3000!**

That's all you need! Both servers will run and work together perfectly. 🎉

