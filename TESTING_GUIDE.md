# 🧪 Testing Guide - Login System

## Manual Testing Checklist

### 1. Setup Verification

- [ ] Backend dependencies installed
- [ ] Frontend dependencies installed
- [ ] Database file created (`db.sqlite`)
- [ ] Backend starts without errors
- [ ] Frontend starts without errors
- [ ] No port conflicts (3000, 5000)

---

### 2. Login Page (UI Testing)

**Scenario: User opens application**

- [ ] Browser opens to `http://localhost:3000`
- [ ] Redirects to `/login` (because not authenticated)
- [ ] Login page displays correctly
- [ ] "Welcome Back" text visible
- [ ] Login form visible with fields:
  - [ ] Email Address input field
  - [ ] Password input field
  - [ ] Remember Me checkbox
  - [ ] Sign in button
  - [ ] Lost your password link
  - [ ] Terms of Service & Privacy Policy

**Scenario: Form validation**

- [ ] Click "Sign in" with empty fields → Error message shows
- [ ] Enter username only → Error on submit
- [ ] Enter password only → Error on submit
- [ ] Both fields populated → Allows submit

---

### 3. Authentication Testing

**Test Case 1: Valid Credentials**

```
Username: demo
Password: demo123
```

Steps:
1. Enter credentials in form
2. Click "Sign in now"
3. Verify:
   - [ ] Loading state shows briefly
   - [ ] Request sent to `/api/auth/login`
   - [ ] Response received with token
   - [ ] Token saved to localStorage
   - [ ] Redirected to `/home`
   - [ ] Home page loads

**Test Case 2: Invalid Credentials**

```
Username: wronguser
Password: wrongpass
```

Steps:
1. Enter credentials
2. Click "Sign in"
3. Verify:
   - [ ] Error message: "Invalid username or password"
   - [ ] Page stays on login
   - [ ] No token saved

**Test Case 3: Non-existent User**

```
Username: nonexistent
Password: test123
```

Steps:
1. Enter credentials
2. Click "Sign in"
3. Verify:
   - [ ] Error message shows
   - [ ] Stays on login page
   - [ ] No redirect

**Test Case 4: Remember Me**

Steps:
1. Check "Remember Me"
2. Enter demo / demo123
3. Click "Sign in"
4. Verify:
   - [ ] Open Dev Tools → Application → LocalStorage
   - [ ] `rememberMe` = "true"
   - [ ] `rememberedUsername` = "demo"

---

### 4. Home Page (Protected Route Testing)

**Scenario: After successful login**

- [ ] Redirected to `/home`
- [ ] URL changes to `http://localhost:3000/home`
- [ ] Header displays:
  - [ ] Title: "Flood & Landslide Risk Prediction System"
  - [ ] User info: "👤 demo"
  - [ ] "Logout" button visible
- [ ] Flood prediction app loads:
  - [ ] Map div visible
  - [ ] Search input field visible
  - [ ] "Check Place" button visible
  - [ ] "📍 Track My Location" button visible
  - [ ] Results panel (hidden initially)

---

### 5. Route Protection Testing

**Test Case 1: Direct Access to /login (Already Logged In)**

Steps:
1. Login successfully
2. Manually navigate to `http://localhost:3000/login`
3. Verify:
   - [ ] Redirected to `/home` (because already authenticated)

**Test Case 2: Direct Access to /home (Not Logged In)**

Steps:
1. Clear localStorage: `localStorage.clear()`
2. Manually navigate to `http://localhost:3000/home`
3. Verify:
   - [ ] Redirected to `/login`

**Test Case 3: Logout → Access Protected Route**

Steps:
1. Login and load home page
2. Click "Logout" button
3. Verify:
   - [ ] LocalStorage cleared (auth_token removed)
   - [ ] Redirected to `/login`
4. Manually navigate to `/home`
5. Verify:
   - [ ] Redirected back to `/login`

---

### 6. FloodPrediction Features (Preserved Functionality)

**Test Case 1: Search by Place Name**

Steps:
1. Logged in, on home page
2. Enter place: "Delhi"
3. Click "Check Place"
4. Verify:
   - [ ] API calls `/search-location?q=Delhi`
   - [ ] Coordinates fetched
   - [ ] Map updates with location
   - [ ] Prediction data fetches from `/predict`
   - [ ] Results panel populates with:
     - [ ] Location name
     - [ ] Flood risk
     - [ ] Rainfall data
     - [ ] Landslide risk
     - [ ] Temperature
     - [ ] Humidity
     - [ ] Recommendation

**Test Case 2: Current Location**

Steps:
1. Click "📍 Track My Location"
2. Browser asks for permission
3. Click "Allow"
4. Verify:
   - [ ] Geolocation API used
   - [ ] Coordinates captured
   - [ ] Map centers on location
   - [ ] Prediction fetches for coordinates
   - [ ] Results display

**Test Case 3: Right-click on Map**

Steps:
1. Right-click on map location
2. Verify:
   - [ ] Location marker appears
   - [ ] Prediction fetches for that location
   - [ ] Results display

---

### 7. Logout Testing

**Scenario: User Logout**

Steps:
1. Logged in on home page
2. Click "Logout" button
3. Verify:
   - [ ] Button click handled
   - [ ] `onLogout()` callback called
   - [ ] State: `isAuthenticated = false`
   - [ ] localStorage cleared
   - [ ] Redirected to `/login`
4. Manually try to access `/home`
   - [ ] Redirected to `/login`

---

### 8. API Testing (Developer Testing)

**Test Login Endpoint:**

```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"demo","password":"demo123"}'
```

Expected Response (200):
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

**Test Verify Endpoint:**

```bash
curl -X POST http://localhost:5000/api/auth/verify \
  -H "Authorization: Bearer <token_from_above>"
```

Expected Response (200):
```json
{
    "success": true,
    "user": {
        "id": 1,
        "username": "demo"
    }
}
```

**Test Invalid Token:**

```bash
curl -X POST http://localhost:5000/api/auth/verify \
  -H "Authorization: Bearer invalid_token"
```

Expected Response (401):
```json
{
    "error": "Invalid or expired token"
}
```

---

### 9. Browser Console Testing

**Check for Errors:**

Steps:
1. Open DevTools (F12)
2. Go to Console tab
3. Verify:
   - [ ] No red errors
   - [ ] No network failures
   - [ ] Clear logs for API calls

**Check Network Traffic:**

Steps:
1. Open DevTools → Network tab
2. Filter by "Fetch/XHR"
3. Do a login
4. Verify:
   - [ ] POST to `/api/auth/login` → 200
   - [ ] Response has token
   - [ ] Headers include Content-Type: application/json

**Check LocalStorage:**

Steps:
1. Open DevTools → Application tab
2. Click LocalStorage
3. Select `http://localhost:3000`
4. Verify after login:
   - [ ] `auth_token` key exists
   - [ ] Value is a JWT token (starts with `eyJ`)
5. Verify after logout:
   - [ ] `auth_token` removed

---

### 10. Responsive Design Testing

**Mobile View (375px width):**

Steps:
1. Open DevTools
2. Click Device Toolbar (Ctrl+Shift+M)
3. Select iPhone SE
4. Verify:
   - [ ] Login form still visible and functional
   - [ ] No horizontal scroll
   - [ ] Buttons clickable
   - [ ] Form fields usable
   - [ ] Home page responsive

**Tablet View (768px width):**

- [ ] Layout adjusts properly
- [ ] All elements visible
- [ ] Touch-friendly buttons

**Desktop View (1920px width):**

- [ ] Full layout visible
- [ ] Two-column login (left welcome, right form)
- [ ] No excessive spacing

---

### 11. Cross-Browser Testing

Test on:
- [ ] Chrome
- [ ] Firefox
- [ ] Safari
- [ ] Edge

Verify:
- [ ] Login works
- [ ] Redirect works
- [ ] localStorage available
- [ ] No browser-specific errors

---

### 12. Performance Testing

**Page Load Time:**

Steps:
1. Open DevTools → Performance tab
2. Click record
3. Navigate to app
4. Record for 5 seconds
5. Verify:
   - [ ] Load time < 3 seconds
   - [ ] No long tasks (> 50ms)
   - [ ] Smooth animations

**Network Performance:**

- [ ] Login API response < 200ms
- [ ] Verify API response < 100ms
- [ ] Prediction API response < 500ms

---

### 13. Database Testing

**Verify User Creation:**

```bash
cd "flood prediction project\backend"
python
```

```python
from database import get_user_by_username, verify_password
user = get_user_by_username('demo')
print(f"User found: {user['username']}")
print(f"Password verified: {verify_password('demo123', user['password'])}")
```

Expected:
```
User found: demo
Password verified: True
```

**Check Database Schema:**

```bash
sqlite3 db.sqlite ".tables"
sqlite3 db.sqlite ".schema users"
sqlite3 db.sqlite "SELECT COUNT(*) FROM users;"
```

---

### 14. Edge Cases

**Test Case 1: Rapid Clicking Login Button**

- [ ] Button disabled during request
- [ ] Only one API call made
- [ ] Loading state shows

**Test Case 2: Network Error During Login**

- [ ] Backend stops
- [ ] Try login
- [ ] Error message shows: "Login failed"
- [ ] Stays on login page

**Test Case 3: Corrupted Token in localStorage**

- [ ] Edit console: `localStorage.setItem('auth_token', 'corrupted')`
- [ ] Refresh page
- [ ] Should redirect to login (token invalid)

**Test Case 4: Expired Token**

- [ ] Login gets token
- [ ] Manually set expiry to past: JWT with `exp: 0`
- [ ] Try to access protected route
- [ ] Should redirect to login

**Test Case 5: Missing Authorization Header**

- [ ] Call verified endpoint without token
- [ ] Should return 401: "No token provided"

---

## Automated Testing (Optional)

### Frontend Unit Tests (with Jest + React Testing Library)

```bash
npm test
```

### Backend Unit Tests (with pytest)

```bash
pip install pytest
pytest tests/
```

---

## Performance Benchmarks

| Metric | Target | Actual |
|--------|--------|--------|
| Login API Response | < 200ms | ___ |
| Page Load (cold) | < 3s | ___ |
| Page Load (cached) | < 1s | ___ |
| Verify Token | < 100ms | ___ |
| Prediction API | < 500ms | ___ |

---

## Bug Report Template

```
Title: [Brief description]

Environment:
- OS: Windows/Mac/Linux
- Browser: Chrome/Firefox/Safari
- Backend: Running/Not running
- Frontend: Running/Not running

Steps to Reproduce:
1. 
2. 
3. 

Expected Result:
[What should happen]

Actual Result:
[What actually happened]

Screenshots:
[Attach if applicable]

Console Errors:
[Copy errors from DevTools]

Network Requests:
[Check Network tab in DevTools]
```

---

## Testing Completion Checklist

- [ ] All 14 test cases passed
- [ ] No browser console errors
- [ ] Responsive on mobile/tablet/desktop
- [ ] Works on multiple browsers
- [ ] API endpoints responding correctly
- [ ] Database operations working
- [ ] JWT token generation/verification working
- [ ] Route protection working
- [ ] Original flood app features preserved
- [ ] Performance acceptable
- [ ] Logout clears all data
- [ ] Re-login creates new session

---

**Status**: Ready for Production ✅ / Needs Fixes ❌

**Tester Name**: _______________

**Test Date**: _______________

**Notes**: 
_______________
_______________
