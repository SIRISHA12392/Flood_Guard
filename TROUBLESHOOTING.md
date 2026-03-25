# 🔧 Troubleshooting Guide

## Common Issues & Solutions

---

## 1. Backend Issues

### Issue: "ModuleNotFoundError: No module named 'database'"

**Symptoms:**
```
Traceback (most recent call last):
  File "app.py", line 1, in <module>
    from database import init_db, create_demo_users
ModuleNotFoundError: No module named 'database'
```

**Cause:** Python import path issue or wrong directory

**Solution:**
```bash
# Make sure you're in the backend directory
cd "flood prediction project\backend"

# List files to verify database.py exists
dir database.py

# Run the app
python app.py
```

---

### Issue: "Address already in use" on port 5000

**Symptoms:**
```
Address already in use
OSError: [Errno 48] Address already in use
```

**Cause:** Port 5000 still in use by another process

**Solution (Windows):**
```bash
# Find process using port 5000
netstat -ano | findstr :5000

# Kill the process (replace PID with actual number)
taskkill /PID <PID> /F

# Or use different port
python app.py --port 5001
```

**Solution (Mac/Linux):**
```bash
# Find process using port 5000
lsof -i :5000

# Kill the process
kill -9 <PID>
```

---

### Issue: "ModuleNotFoundError: No module named 'flask_cors'"

**Symptoms:**
```
ModuleNotFoundError: No module named 'flask_cors'
```

**Cause:** Flask-CORS not installed

**Solution:**
```bash
pip install flask-cors
pip install -r requirements.txt
```

---

### Issue: "No module named 'jwt'"

**Symptoms:**
```
ModuleNotFoundError: No module named 'jwt'
```

**Cause:** PyJWT not installed

**Solution:**
```bash
pip install PyJWT
pip install -r requirements.txt
```

---

### Issue: Database file not creating

**Symptoms:**
- Login fails
- "No such table: users" error

**Cause:** Database.py not initializing or wrong path

**Solution:**
```bash
cd "flood prediction project\backend"

# Manually initialize
python -c "from database import init_db, create_demo_users; init_db(); create_demo_users(); print('Done!')"

# Verify database created
dir db.sqlite

# Check tables
sqlite3 db.sqlite ".tables"
```

---

### Issue: "jwt.exceptions.DecodeError: Signature verification failed"

**Symptoms:**
```
jwt.exceptions.DecodeError: Signature verification failed
```

**Cause:** Token signed with different secret key or corrupted

**Solution:**
1. Clear browser localStorage
2. Login again to get new token
3. Verify `.env` has same SECRET_KEY as before

---

### Issue: CORS error in browser console

**Symptoms:**
```
Access to XMLHttpRequest at 'http://localhost:5000/api/auth/login' from origin 'http://localhost:3000' 
has been blocked by CORS policy
```

**Cause:** CORS not enabled or misconfigured

**Solution:**
Verify in `app.py`:
```python
from flask_cors import CORS
CORS(app, resources={r"/api/*": {"origins": "*"}})
```

If not there, add it right after Flask initialization.

---

### Issue: 500 Internal Server Error on login

**Symptoms:**
- Login button doesn't work
- 500 error in Network tab

**Solution:**
1. Check backend console for error message
2. Verify database.py imported correctly
3. Check auth.py file exists
4. Restart backend server

---

## 2. Frontend Issues

### Issue: "Port 3000 already in use"

**Symptoms:**
```
error: listen EADDRINUSE: address already in use 127.0.0.1:3000
```

**Solution (Windows):**
```bash
# Kill process on port 3000
netstat -ano | findstr :3000
taskkill /PID <PID> /F

# Or use different port
npm run dev -- --port 3001
```

**Solution (Mac/Linux):**
```bash
lsof -i :3000
kill -9 <PID>
```

---

### Issue: "npm: command not found"

**Symptoms:**
```
'npm' is not recognized as an internal or external command
```

**Cause:** Node.js/npm not installed

**Solution:**
1. Download from https://nodejs.org/
2. Install Node.js (includes npm)
3. Restart terminal
4. Verify: `npm --version`

---

### Issue: "node_modules" folder missing

**Symptoms:**
```
Error: Cannot find module 'react'
```

**Cause:** Dependencies not installed

**Solution:**
```bash
cd "flood prediction project\frontend"
npm install
```

---

### Issue: "Vite not found"

**Symptoms:**
```
'vite' is not recognized as an internal or external command
```

**Solution:**
```bash
cd "flood prediction project\frontend"
npm install
npm run dev
```

---

### Issue: React app shows white blank page

**Symptoms:**
- Page loads but nothing displays
- No console errors

**Cause:** 
- React not initialized
- root div not found
- Build issue

**Solution:**
```bash
# Hard refresh
Ctrl+Shift+Delete (Windows) or Cmd+Shift+Delete (Mac)

# Then
Ctrl+F5 (Windows) or Cmd+Shift+R (Mac)

# If still blank, check console (F12)
# Look for JavaScript errors
```

---

### Issue: Blank login page with no styling

**Symptoms:**
- Login page loads but no CSS
- Form elements visible but not styled

**Cause:** CSS files not imported or bundling issue

**Solution:**
1. Check browser console (F12)
2. Look for 404 errors for CSS files
3. Restart dev server: `npm run dev`
4. Clear cache: `Ctrl+Shift+Delete`

---

### Issue: "Cannot find module './Login.css'"

**Symptoms:**
```
Module not found: Error: Can't resolve './Login.css'
```

**Cause:** CSS file in wrong location or typo

**Solution:**
```bash
# Verify file exists
dir "flood prediction project\frontend\src\pages\Login.css"

# Verify import path in Login.jsx
# Should be: import './Login.css'
```

---

## 3. Authentication Issues

### Issue: Login button disabled/not responding

**Symptoms:**
- Click login, nothing happens
- Button stays disabled

**Cause:**
- Form validation failing
- API not responding
- Network error

**Solution:**
1. Open DevTools (F12) → Console
2. Check for JavaScript errors
3. Check Network tab for API calls
4. Verify username/password not empty

---

### Issue: "Invalid credentials" error

**Symptoms:**
- Login fails with error message

**Solution:**
Check credentials:
```bash
cd "flood prediction project\backend"
python -c "from database import get_user_by_username, verify_password; u = get_user_by_username('demo'); print(u); print(verify_password('demo123', u['password']) if u else 'user not found')"
```

Expected output: `True`

---

### Issue: Token not saving to localStorage

**Symptoms:**
- Login succeeds but redirects back to login
- Token not visible in DevTools

**Cause:** localStorage disabled or not supported

**Solution:**
1. Check DevTools → Application → LocalStorage
2. Try Chrome instead of other browsers
3. Disable browser extensions
4. Check for browser privacy mode (disable it)

---

### Issue: "Token expired" after few minutes

**Symptoms:**
- Can login
- After a few minutes, redirected to login
- Error: "Invalid or expired token"

**Cause:** Token expiry set too short in auth.py

**Solution:**
In `backend/auth.py`, find:
```python
TOKEN_EXPIRY_HOURS = 24
```

Increase if needed (but 24 hours is recommended)

---

### Issue: Logout doesn't clear token

**Symptoms:**
- Click logout
- Token still in localStorage
- Can still access home page

**Cause:** 
- Logout function not called
- localStorage not cleared
- React state not updated

**Solution:**
Open DevTools → Console:
```javascript
// Manually clear
localStorage.removeItem('auth_token')

// Then refresh
location.reload()
```

---

## 4. API Issues

### Issue: API returns 400 Bad Request

**Symptoms:**
```json
{
    "error": "No JSON data provided"
}
```

**Cause:** Request not sending JSON or missing headers

**Solution:**
Verify request headers:
```javascript
axios.post('/api/auth/login', {
    username: email,
    password: password
}, {
    headers: {
        'Content-Type': 'application/json'
    }
})
```

---

### Issue: API returns 401 Unauthorized

**Symptoms:**
- Verify endpoint returns 401
- Token verification fails

**Cause:**
- Invalid token
- Token expired
- Wrong SECRET_KEY

**Solution:**
1. Clear localStorage
2. Get new token by logging in
3. Check token format: should start with `eyJ`

---

### Issue: 404 Not Found errors in Network tab

**Symptoms:**
- API calls fail with 404
- `/api/auth/login` → 404

**Cause:**
- Backend not running
- URL mismatch
- Blueprint not registered

**Solution:**
1. Verify backend running: `http://localhost:5000`
2. Check auth.py blueprint registered in app.py
3. Check URL spelling exact match

---

## 5. Routing Issues

### Issue: Stuck on login page, can't redirect to home

**Symptoms:**
- Login successful
- Still on login page
- No redirect happening

**Cause:**
- navigate() not called
- React Router not working
- useNavigate hook issue

**Solution:**
1. Check browser console for errors
2. Verify React Router installed: `npm list react-router-dom`
3. Check BrowserRouter in App.jsx

---

### Issue: Redirects to login after every action

**Symptoms:**
- Login works
- Redirects to home
- Click anything, back to login

**Cause:** Token verification failing

**Solution:**
1. Check token in localStorage: `localStorage.getItem('auth_token')`
2. Test verify endpoint manually
3. Check token expiry

---

### Issue: Direct URL access doesn't redirect

**Symptoms:**
- Type `/home` URL directly
- Not redirected to login if not authenticated

**Cause:** Route protection not working

**Solution:**
Verify `ProtectedRoute.jsx`:
```javascript
if (!isAuthenticated) {
    return <Navigate to="/login" replace />
}
```

---

## 6. Database Issues

### Issue: "database is locked" error

**Symptoms:**
```
sqlite3.OperationalError: database is locked
```

**Cause:** Multiple connections, already in use

**Solution:**
1. Restart backend
2. Close any other SQLite connections
3. Verify only one instance of app.py running

---

### Issue: Users table doesn't exist

**Symptoms:**
```
sqlite3.OperationalError: no such table: users
```

**Cause:** Database not initialized

**Solution:**
```bash
cd backend
python -c "from database import init_db; init_db(); print('Created!')"
```

---

### Issue: Can't insert new user (duplicate key error)

**Symptoms:**
```
sqlite3.IntegrityError: UNIQUE constraint failed: users.username
```

**Cause:** Username already exists

**Solution:**
Use different username or delete existing:
```bash
sqlite3 db.sqlite
sqlite> SELECT * FROM users;
sqlite> DELETE FROM users WHERE username='demo';
sqlite> .quit
```

---

### Issue: Password verification fails

**Symptoms:**
- User password correct, but login fails
- verify_password returns False

**Cause:** 
- Password corrupt
- Hashing algorithm changed
- Database corruption

**Solution:**
1. Delete user
2. Register with new password
3. Verify bcrypt version matches requirements.txt

---

## 7. Performance Issues

### Issue: Slow login response

**Symptoms:**
- Login takes 5+ seconds
- API response slow

**Cause:**
- Network latency
- Bcrypt too slow (unlikely)
- Backend overloaded

**Solution:**
1. Check Network tab response time
2. Verify backend not running other processes
3. Check internet connection

---

### Issue: Page loads very slowly

**Symptoms:**
- White screen for long time
- Frontend dev server slow

**Cause:**
- npm dependencies not optimized
- React not optimized
- Network slow

**Solution:**
```bash
npm run build  # Build for production
npm run preview
```

---

## 8. Environment & Config Issues

### Issue: Environment variables not loading

**Symptoms:**
- .env file created but variables not used
- SECRET_KEY not from .env

**Cause:** python-dotenv not installed or not called

**Solution:**
```bash
pip install python-dotenv
```

Then in auth.py:
```python
from dotenv import load_dotenv
load_dotenv()
SECRET_KEY = os.environ.get('SECRET_KEY', 'default')
```

---

### Issue: ".env file not found"

**Symptoms:**
- Warning about missing .env

**Cause:** .env file not created

**Solution:**
Create `backend/.env`:
```
SECRET_KEY=your-secret-key-here
FLASK_ENV=development
DEBUG=True
```

---

## 9. Browser & DevTools Issues

### Issue: Can't see API requests in Network tab

**Symptoms:**
- Network tab empty
- Can't debug API calls

**Solution:**
1. F12 → Network tab
2. Keep DevTools open BEFORE clicking login
3. Filter by "XHR" to see API calls only
4. Look for `/api/auth/login` request

---

### Issue: LocalStorage not showing in DevTools

**Symptoms:**
- Application tab empty
- No LocalStorage data visible

**Solution:**
1. F12 → Application tab
2. Left panel → LocalStorage
3. Click on `http://localhost:3000`
4. Right panel should show key-value pairs

---

### Issue: Token visible in DevTools but login still fails

**Symptoms:**
- Token in localStorage
- Verify endpoint returns 401

**Cause:** Token corrupted or keys mismatched

**Solution:**
```javascript
// In console, check token format
const token = localStorage.getItem('auth_token')
console.log(token)
// Should start with: eyJ0eXAi
```

---

## 10. General Debugging Workflow

### When Something Breaks, Follow This Order:

**Step 1: Check Backend**
```bash
cd "flood prediction project\backend"
python app.py
```
- Does it start without errors?
- Any exceptions printed?

**Step 2: Check Frontend**
```bash
cd "flood prediction project\frontend"
npm run dev
```
- Does it compile without errors?
- Can you access `http://localhost:3000`?

**Step 3: Check Console**
- F12 → Console tab
- Any red errors?
- Any warnings?

**Step 4: Check Network**
- F12 → Network tab
- Click login button
- Look for request to `/api/auth/login`
- Check response status (200, 401, 500?)
- Look at response body

**Step 5: Check Database**
```bash
sqlite3 "flood prediction project\backend\db.sqlite"
SELECT * FROM users;
```
- Do users exist?
- Is data correct?

**Step 6: Check Environment**
- .env file exists?
- SECRET_KEY set?
- Database path correct?

---

## Still Having Issues?

### Create a Debug Report:

```
OS: Windows/Mac/Linux
Python version: 3.x.x
Node version: 16.x.x

When did it break?
- During setup?
- During login?
- After login?

Error message (exact):
[Copy from console]

Steps to reproduce:
1. 
2. 
3. 

Backend logs:
[Copy from terminal]

Frontend logs (Console tab):
[Copy from DevTools]

Network request:
[Export HAR file from DevTools → Network tab]
```

---

## Getting Help

1. **Check These Guides:**
   - LOGIN_SYSTEM_GUIDE.md - Full documentation
   - QUICK_START.md - Quick reference
   - ARCHITECTURE.md - System design
   - TESTING_GUIDE.md - Testing checklist

2. **Common Fixes:**
   - Restart backend: `Ctrl+C` then `python app.py`
   - Restart frontend: `Ctrl+C` then `npm run dev`
   - Clear cache: `Ctrl+Shift+Delete`
   - Fresh install: `rm -rf node_modules && npm install`

3. **Search Online:**
   - Copy exact error message
   - Add "flask" or "react" to search
   - Check StackOverflow

---

## Checklist for Common Fixes

- [ ] Both servers running? (Ports 3000 & 5000)
- [ ] No typos in username/password?
- [ ] Database exists? (db.sqlite)
- [ ] Dependencies installed?
- [ ] No firewall blocking?
- [ ] No VPN issues?
- [ ] Browser cache cleared?
- [ ] Latest browser version?
- [ ] No antivirus blocking?
- [ ] Correct file paths?

---

**Remember:** Most issues are due to:
1. Server not running (60%)
2. Wrong port (15%)
3. Dependencies missing (15%)
4. User typo (10%)

Check these first! 🎯
