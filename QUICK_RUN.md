# 🚀 QUICK START - ONE COMMAND TO RUN EVERYTHING

## ⚡ THE FASTEST WAY

### **Option 1: Double-click this file**
```
START_APP.bat
```
This opens both servers automatically!

---

## 📋 What Happens

1. ✅ Backend starts on port 5000
2. ✅ Frontend starts on port 3000  
3. ✅ Browser automatically opens http://localhost:3000

---

## 🌐 Login & Use

After the app loads:

1. **Login Page:** http://localhost:3000
2. **Credentials:**
   - Username: `demo` or `sorisha` or create new
   - Password: `demo123` or your created password
3. **Home Page:** Interactive flood prediction map
4. **Features:**
   - 🗺️ Click on map to check location
   - 🔍 Search by place name
   - 📍 Track your location
   - ⚠️ View flood/landslide risk

---

## 🛑 Stop Servers

Press `CTRL+C` in each terminal to stop the servers.

---

## 📱 Map Features

✅ **Right-click on map:** Select any location  
✅ **Search box:** Enter place name (e.g., Delhi, Munnar)  
✅ **Track Location:** Use your current GPS location  
✅ **View Results:** See flood/landslide risk prediction  

---

## 🔧 If START_APP.bat Doesn't Work

### **Manual Method (Option 2):**

**Terminal 1:**
```
cd flood prediction project\backend
python app.py
```

**Terminal 2:**
```
cd flood prediction project\frontend
npm run dev
```

Then open: http://localhost:3000

---

## ✅ Troubleshooting

### Map not showing?
- Refresh browser (Ctrl+R)
- Wait 5 seconds for map to load

### Can't login?
- Check username/password
- Create new account instead

### Port 3000 in use?
- Frontend automatically uses 3001
- Go to http://localhost:3001

### Backend not responding?
- Check Terminal 1 is showing: `Running on http://127.0.0.1:5000`
- Restart with python app.py

---

## 🎯 Complete Workflow

```
1. Double-click START_APP.bat
   ↓
2. Two terminals open automatically
   ↓
3. Frontend loads at http://localhost:3000
   ↓
4. Login with credentials
   ↓
5. See interactive flood prediction map
   ↓
6. Use all features!
```

---

## 📊 System Status

| Component | Port | URL |
|-----------|------|-----|
| Backend (Flask) | 5000 | http://localhost:5000 |
| Frontend (React) | 3000 | http://localhost:3000 |
| Map Data | - | OpenStreetMap |
| Weather Data | - | OpenWeatherMap |

---

## ✨ Features

✅ User Registration  
✅ Secure Login  
✅ Interactive Map  
✅ Flood Risk Prediction  
✅ Landslide Risk Detection  
✅ Location Search  
✅ GPS Tracking  
✅ Real-time Weather Data  
✅ User Profile  

---

**Just run START_APP.bat and enjoy!** 🎉

For Windows users - this is the simplest way to start everything!
