# 🚀 Installation & Setup Guide

## Quick Start (Windows Users)

### Step 1: Clone Repository
Open PowerShell and run:
```powershell
git clone https://github.com/SIRISHA12392/flood-and-landslide-prediction.git
cd flood-and-landslide-prediction
```

### Step 2: Create Virtual Environment
```powershell
python -m venv venv
```

### Step 3: Activate Virtual Environment
```powershell
.\venv\Scripts\Activate.ps1
```

### Step 4: Install Dependencies
```powershell
pip install -r requirements.txt
```

### Step 5: Configure API Key
1. Edit `flood prediction project/backend/app.py`
2. Update the API key (optional - current key works for demo)
3. Get free key from: https://openweathermap.org/api

### Step 6: Run Application
```powershell
cd "flood prediction project/backend"
python app.py
```

### Step 7: Open in Browser
Navigate to: **http://localhost:5000**

---

## Quick Start (macOS/Linux Users)

### Step 1: Clone Repository
```bash
git clone https://github.com/SIRISHA12392/flood-and-landslide-prediction.git
cd flood-and-landslide-prediction
```

### Step 2: Create Virtual Environment
```bash
python3 -m venv venv
```

### Step 3: Activate Virtual Environment
```bash
source venv/bin/activate
```

### Step 4: Install Dependencies
```bash
pip install -r requirements.txt
```

### Step 5: Run Application
```bash
cd "flood prediction project/backend"
python app.py
```

### Step 6: Open in Browser
Navigate to: **http://localhost:5000**

---

## Detailed Configuration

### Changing the OpenWeatherMap API Key

1. **Get your own API key:**
   - Visit: https://openweathermap.org/api
   - Sign up for free
   - Copy your API key

2. **Update in app.py:**
   ```python
   # Line 8 in app.py
   API_KEY = "your_new_api_key_here"
   ```

3. **Restart the server:**
   - Stop the running server (Ctrl+C)
   - Run `python app.py` again

### Changing the Port

If port 5000 is already in use:

**Windows:**
```powershell
netstat -ano | findstr :5000
taskkill /PID <PID> /F
```

**macOS/Linux:**
```bash
lsof -ti:5000 | xargs kill -9
```

Or change port in `app.py` (last line):
```python
if __name__ == '__main__':
    app.run(debug=True, port=8000)  # Change 5000 to 8000
```

---

## Project Files Overview

### Backend Files

**app.py** - Main Flask application
```
- GET / → Serves index.html
- POST /predict → Returns flood/landslide predictions
- GET /search-location → Searches location by place name
- GET /reverse-geocode → Converts coordinates to place name
```

### Frontend Files

**index.html** - Main UI structure
- Search controls
- Map container
- Results panel

**script.js** - Frontend logic
- Map initialization (Leaflet.js)
- Location search
- Right-click map handler
- API communication
- Results display

**style.css** - Styling
- Responsive design
- Color themes
- Component styling

---

## Troubleshooting

### Issue: "Port 5000 already in use"

**Solution:**
- Windows: `taskkill /F /PID <process_id>`
- macOS: `lsof -ti:5000 | xargs kill -9`
- Or change port in app.py

### Issue: "ModuleNotFoundError: No module named 'flask'"

**Solution:**
```bash
pip install -r requirements.txt
```

Make sure virtual environment is activated!

### Issue: "Location not found"

**Solution:**
- Use full place name (e.g., "Vellore, Tamil Nadu")
- Try using district/state names
- Right-click on map to select location

### Issue: "Map not displaying"

**Solution:**
- Clear browser cache (Ctrl+Shift+Delete)
- Disable browser extensions
- Try a different browser
- Check browser console (F12)

### Issue: "Weather data not loading"

**Solution:**
- Verify internet connection
- Check API key is valid
- Visit: https://openweathermap.org/api
- Check API usage quota

### Issue: "Python not found"

**Solution:**
- Install Python 3.8+
- During install, check "Add Python to PATH"
- Restart terminal after installation

---

## Development Tips

### Enable Debug Mode
In `app.py`, it's already enabled:
```python
app.run(debug=True)
```

This enables:
- Auto-reload on code changes
- Detailed error messages
- Interactive debugger

### Check Logs
Server logs will show:
- Request details
- Error messages
- API responses

### Test API Endpoints

**Test search endpoint:**
```
http://localhost:5000/search-location?q=Bangalore
```

**Test reverse geocode:**
```
http://localhost:5000/reverse-geocode?lat=12.9716&lon=77.5946
```

---

## File Permissions

If you get permission errors:

**Windows:**
```powershell
icacls "C:\path\to\project" /grant Users:F /T
```

**macOS/Linux:**
```bash
chmod -R 755 ./flood\ prediction\ project
```

---

## Virtual Environment Management

### Deactivate Virtual Environment
```bash
deactivate
```

### Delete Virtual Environment
```bash
rm -r venv   # macOS/Linux
rmdir /s venv  # Windows
```

### Create Fresh Virtual Environment
```bash
python -m venv venv
source venv/bin/activate  # macOS/Linux
.\venv\Scripts\Activate.ps1  # Windows
pip install -r requirements.txt
```

---

## Production Deployment

For production, use a proper WSGI server:

### Install Gunicorn (Unix-like systems)
```bash
pip install gunicorn
gunicorn -w 4 -b 0.0.0.0:8000 app:app
```

### Install Waitress (Windows)
```bash
pip install waitress
waitress-serve --port=8000 app:app
```

### Docker Deployment

Create `Dockerfile`:
```dockerfile
FROM python:3.9-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install -r requirements.txt
COPY . .
CMD ["python", "flood prediction project/backend/app.py"]
```

Build and run:
```bash
docker build -t flood-prediction .
docker run -p 5000:5000 flood-prediction
```

---

## Browser Compatibility

✅ Tested and working on:
- Chrome/Chromium (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

---

## System Requirements

**Minimum:**
- Python 3.8+
- 512 MB RAM
- 100 MB free disk space
- Active internet connection

**Recommended:**
- Python 3.9+
- 1 GB RAM
- 500 MB free disk space
- High-speed internet

---

## Performance Tips

1. **Clear browser cache** periodically
2. **Use Chrome DevTools** to monitor network requests
3. **Check prediction response times** in F12 console
4. **Monitor API rate limits** (OpenWeatherMap free tier: 60 calls/min)

---

## Getting Help

1. **Check README.md** for features and usage
2. **Review GitHub Issues** for common problems
3. **Check browser console** (F12) for JavaScript errors
4. **Check terminal logs** for backend errors

---

## Additional Resources

- [Flask Documentation](https://flask.palletsprojects.com/)
- [Leaflet.js Docs](https://leafletjs.com/)
- [OpenWeatherMap API](https://openweathermap.org/api)
- [OpenStreetMap Nominatim](https://nominatim.org/)

---

**Version**: 2.0  
**Last Updated**: March 2026  
**Status**: ✅ Ready to Deploy
