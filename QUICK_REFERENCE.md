# 🚀 Quick Start Reference

## ⚡ 30-Second Setup

### Terminal 1: Backend (Python)
```bash
cd flood\ prediction\ project/backend
python -m venv venv
venv\Scripts\activate
pip install flask flask-cors requests python-dotenv bcrypt pyjwt werkzeug
python app.py
```
✅ Server running at: **http://localhost:5000**

### Terminal 2: Frontend (React)
```bash
cd flood\ prediction\ project/frontend
npm install
npm run dev
```
✅ App running at: **http://localhost:5173**

---

## 📱 How to Test

### Step 1: Navigate to Application
Open your browser and go to:
```
http://localhost:5173
```

### Step 2: Login
Use these test credentials:
```
Username: risk_officer_01
Password: password123
```

Or register a new account by clicking "Create new account"

### Step 3: Test Location Search
Try these locations:
```
- Mumbai
- Delhi
- Munnar
- Bangalore
- Kerala
- Goa
```

### Step 4: Get Prediction
1. Enter a location
2. Click "Search" or "My Location"
3. Click "Get Prediction"
4. View results with risk assessment

### Step 5: Download Report
Click "📥 Download Report" to save results

---

## 🎯 All URLs

| Purpose | URL |
|---------|-----|
| Frontend App | http://localhost:5173 |
| Flask API | http://localhost:5000 |
| Login | http://localhost:5173 (automatic) |
| Dashboard | http://localhost:5173/home |
| Map | http://localhost:5173/map |
| Results | http://localhost:5173/results |

---

## 📋 File Checklist

**Backend Files Created/Modified:**
- ✅ `app.py` - Flask server (already exists)
- ✅ `auth.py` - Authentication (already exists)
- ✅ `database.py` - Database setup (already exists)
- ✅ `flood_model.pkl` - ML model (already exists)

**Frontend Files Created/Modified:**
- ✅ `src/services/api.js` - API client (NEW)
- ✅ `src/utils/toast.js` - Notifications (NEW)
- ✅ `src/components/Loading.jsx` - Spinner (NEW)
- ✅ `src/pages/Home.jsx` - Dashboard (UPDATED)
- ✅ `src/pages/Map.jsx` - Map page (NEW)
- ✅ `src/pages/Results.jsx` - Results page (NEW)
- ✅ `src/pages/Map.css` - Map styles (NEW)
- ✅ `src/pages/Results.css` - Results styles (NEW)
- ✅ `src/App.jsx` - Routes (UPDATED)
- ✅ `src/index.css` - Global styles (NEW)

---

## 🔌 API Endpoints (Quick Reference)

### Authentication
```
POST /api/auth/login
{
  "username": "risk_officer_01",
  "password": "password123"
}
```

### Predictions
```
POST /api/predict
{
  "lat": 19.0760,
  "lon": 72.8777,
  "location_name": "Mumbai"
}
```

### Location Search
```
GET /api/search-location?q=Mumbai
```

### Reverse Geocode
```
GET /api/reverse-geocode?lat=19.076&lon=72.877
```

---

## ⚠️ Troubleshooting

| Problem | Solution |
|---------|----------|
| Port 5000 in use | `netstat -ano \| findstr :5000` → Kill process |
| Port 5173 in use | Kill previous npm dev process |
| CORS error | Check Flask CORS is enabled: `CORS(app)` |
| API not responding | Ensure both servers running |
| Location not found | Try different location name |
| Map not loading | Check browser console for errors |
| Login fails | Use test credentials or register |

---

## 💡 Quick Tips

1. **Always start Flask first** (it needs to be running for frontend to work)
2. **Create .env.local** in frontend folder with:
   ```
   REACT_APP_API_URL=http://localhost:5000
   ```
3. **Browser DevTools** (F12) shows API calls in Network tab
4. **Console tab** shows any JavaScript errors
5. **Refresh page** if something doesn't load properly

---

## 🧪 Test Cases

### Test 1: Login Flow
- [ ] Navigate to http://localhost:5173
- [ ] Enter username and password
- [ ] Click "Sign in now"
- [ ] Should redirect to Dashboard

### Test 2: Location Search
- [ ] Click input field
- [ ] Type "Mumbai"
- [ ] Click "Search"
- [ ] Should show location on map

### Test 3: Current Location
- [ ] Click "My Location"
- [ ] Allow browser permission
- [ ] Should show your location on map

### Test 4: Get Prediction
- [ ] Select any location
- [ ] Click "Get Prediction"
- [ ] Should show results with risk level
- [ ] Check toast notification

### Test 5: Download Report
- [ ] Go to Results page
- [ ] Click "📥 Download Report"
- [ ] File should download as `.txt`

---

## ✅ Success Indicators

When everything works:
- ✅ Can log in with test credentials
- ✅ Can search for locations
- ✅ Map displays marker for location
- ✅ Can get predictions
- ✅ See results with risk level
- ✅ Toast notifications appear
- ✅ Can download report
- ✅ No console errors

---

## 📞 Need Help?

1. Check browser console (F12)
2. Check Flask terminal for errors
3. Verify both servers running
4. Check API responses in Network tab
5. Read INTEGRATION_GUIDE.md

---

**Version**: 1.0.0
**Last Updated**: March 2026
**Status**: ✅ Ready to Test
