# 🌊 FloodGuard India - Setup & Integration Guide

## Project Overview
Full-stack Flood & Landslide Prediction System with:
- **Frontend**: React + Vite + Leaflet Map
- **Backend**: Flask + Python
- **ML Model**: Predictive analysis using weather data
- **APIs**: OpenWeatherMap + OpenStreetMap

---

## 📋 Prerequisites
- Node.js 16+
- Python 3.8+
- pip (Python package manager)
- Modern web browser

---

## 🚀 Quick Setup

### Backend Setup (Flask)

1. **Navigate to backend directory**:
   ```bash
   cd "flood prediction project/backend"
   ```

2. **Create Python virtual environment**:
   ```bash
   python -m venv venv
   
   # On Windows:
   venv\Scripts\activate
   
   # On Mac/Linux:
   source venv/bin/activate
   ```

3. **Install Python dependencies**:
   ```bash
   pip install flask flask-cors requests python-dotenv bcrypt pyjwt werkzeug
   ```

4. **Create `.env` file** (if not exists):
   ```
   FLASK_ENV=development
   FLASK_DEBUG=True
   SECRET_KEY=your-secret-key-here
   ```

5. **Run Flask server**:
   ```bash
   python app.py
   ```
   Server will run on: `http://localhost:5000`

### Frontend Setup (React)

1. **Navigate to frontend directory** (in new terminal):
   ```bash
   cd "flood prediction project/frontend"
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Create `.env.local` file**:
   ```
   REACT_APP_API_URL=http://localhost:5000
   ```

4. **Run development server**:
   ```bash
   npm run dev
   ```
   Application will run on: `http://localhost:5173`

---

## 📝 API Endpoints

### Authentication
- `POST /api/auth/login` - Login user
- `POST /api/auth/register` - Register new user

### Predictions
- `POST /api/predict` - Get flood/landslide prediction
  ```json
  {
    "lat": 19.0760,
    "lon": 72.8777,
    "location_name": "Mumbai"
  }
  ```

- `GET /api/search-location?q=delhi` - Search location by name
- `GET /api/reverse-geocode?lat=19.076&lon=72.877` - Get location name from coordinates

---

## 🎯 Features Implemented

### ✅ Login Page
- User authentication with credentials validation
- Remember Me functionality
- Error handling with toast notifications
- Smooth navigation to dashboard

### ✅ Home/Dashboard Page
- Location input with search functionality
- Current location detection
- Interactive Leaflet map
- Real-time prediction display
- Loading and error states

### ✅ Map Page
- Interactive Leaflet map integration
- Click-to-select locations
- Coordinate display
- Marker placement

### ✅ Results Page
- Comprehensive prediction display
- Weather metrics visualization
- Risk assessment indicators
- Safety recommendations
- Report download functionality

### ✅ UI/UX Features
- Toast notifications (success, error, warning, info)
- Loading spinners
- Responsive design
- Smooth animations
- Color-coded risk levels

---

## 🔐 Default Test Credentials

The system includes demo users for testing:

```
Username: risk_officer_01
Password: password123

Username: officer_02
Password: password123
```

Or register a new account through the Register page.

---

## 📊 Data Flow

```
User Login → Dashboard
    ↓
    ├→ Search Location / Get Current Location
    ↓
    ├→ Display on Map
    ↓
    ├→ Click "Get Prediction"
    ↓
    ├→ API calls: /api/predict + /api/search-location
    ↓
    ├→ Backend fetches weather data from OpenWeatherMap
    ↓
    ├→ ML model predicts risk levels
    ↓
    └→ Display Results with recommendations
```

---

## 🐛 Troubleshooting

### "CORS" Error
**Solution**: Ensure Flask server is running with CORS enabled:
```python
from flask_cors import CORS
CORS(app)
```

### "API_BASE_URL" not found
**Solution**: Check that `.env.local` has correct API URL and reload the page.

### Location not found
**Solution**: 
- Check internet connection
- Try exact spelling or different location names
- OpenWeatherMap API may have rate limits

### Localhost port already in use
**Solution**:
```bash
# Find process on port 5000 (Windows)
netstat -ano | findstr :5000

# Find process on port 5173 (macOS/Linux)
lsof -i :5173
```

---

## 📦 File Structure

```
flood prediction project/
├── backend/
│   ├── app.py                 # Main Flask application
│   ├── auth.py                # Authentication logic
│   ├── database.py            # Database setup
│   ├── requirements.txt        # Python dependencies
│   ├── flood_model.pkl        # Trained ML model
│   └── __pycache__/
│
└── frontend/
    ├── src/
    │   ├── pages/
    │   │   ├── Login.jsx
    │   │   ├── Register.jsx
    │   │   ├── Home.jsx          # Dashboard
    │   │   ├── Map.jsx
    │   │   ├── Results.jsx
    │   │   └── *.css
    │   ├── components/
    │   │   ├── LoginForm.jsx
    │   │   ├── Loading.jsx
    │   │   ├── ProtectedRoute.jsx
    │   │   └── *.jsx
    │   ├── services/
    │   │   └── api.js            # API client
    │   ├── utils/
    │   │   └── toast.js          # Notification system
    │   ├── App.jsx
    │   └── index.jsx
    ├── public/
    ├── package.json
    ├── vite.config.js
    └── .env.local
```

---

## 🎨 Color Scheme

**Risk Levels:**
- 🔴 **High**: `#fb5151` (Red)
- 🟡 **Medium**: `#ffc69a` (Orange)
- 🟢 **Low**: `#82ff99` (Green)
- 🔵 **Primary**: `#00666c` (Teal)

---

## 📚 API Integration Points

### Frontend API Service (`src/services/api.js`)
All API calls go through this service for consistency and token management.

```javascript
import { predictionAPI } from './services/api'

// Get prediction
const result = await predictionAPI.predict(lat, lon, locationName)

// Search location
const location = await predictionAPI.searchLocation("Delhi")

// Reverse geocode
const place = await predictionAPI.reverseGeocode(lat, lon)
```

---

## 🔄 ML Model Integration

The backend uses the trained `flood_model.pkl` file. Features used:
- Latitude & Longitude
- Current rainfall data
- Temperature
- Humidity
- Pressure
- Location type (landslide-prone regions)

Predictions return:
- `risk`: "High" | "Medium" | "Low"
- `rainfall`: Current rainfall in cm
- `landslide`: Landslide risk assessment
- `temperature`: Current temperature
- `humidity`: Current humidity
- `recommendation`: AI-based safety suggestion

---

## 📱 Testing Workflow

1. **Open browser to**: `http://localhost:5173`
2. **Login** with test credentials
3. **Enter location**: "Mumbai", "Delhi", "Munnar", etc.
4. **Click "Check Place"** to search
5. **Click on map** or use "My Location"
6. **Click "Get Prediction"** to analyze
7. **View results** with recommendations
8. **Download report** as needed

---

## 🌐 External Dependencies

- **OpenWeatherMap API**: Real-time weather data
- **OpenStreetMap/Nominatim**: Location search & reverse geocode
- **Leaflet**: Interactive mapping library

---

## 📞 Support

For issues or improvements, refer to:
- Backend logs in terminal
- Browser console (F12)
- Network tab for API calls
- Flask debug mode error messages

---

## ✨ Additional Features

- **Session Persistence**: Auto-logout after inactivity
- **Toast Notifications**: Real-time user feedback
- **Responsive Design**: Works on mobile and desktop
- **Error Recovery**: Graceful error handling throughout
- **Loading States**: Visual feedback during async operations

---

## 🔐 Security Notes

⚠️ **Development Only** - Before production:
- Use environment variables for sensitive data
- Implement proper authentication JWT handling
- Add rate limiting on API endpoints
- Enable HTTPS/SSL
- Implement CORS whitelist properly
- Add input validation on backend
- Sanitize all user inputs

---

**Last Updated**: March 2026
**Version**: 1.0.0
**Status**: ✅ Ready for Testing
