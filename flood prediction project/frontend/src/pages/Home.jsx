import React, { useState, useEffect, useRef, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import './Home.css'

function Home({ user, onLogout }) {
  const navigate = useNavigate()
  const API_BASE_URL = window.__API_BASE_URL__ || 'http://localhost:5000'

  const [locationInput, setLocationInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [predictionData, setPredictionData] = useState(null)
  const [locationName, setLocationName] = useState('')
  const [showResults, setShowResults] = useState(false)
  const [mapReady, setMapReady] = useState(false)
  const [activeMonitoring, setActiveMonitoring] = useState({ name: 'Mumbai Metropolitan', status: 'Stable' })

  // Profile dropdown & Theme state
  const [showProfileMenu, setShowProfileMenu] = useState(false)
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'light')

  useEffect(() => {
    if (theme === 'dark') {
      document.body.classList.add('dark-mode')
    } else {
      document.body.classList.remove('dark-mode')
    }
    localStorage.setItem('theme', theme)
  }, [theme])

  // Click outside to close profile menu
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (showProfileMenu && !e.target.closest('#profile-dropdown-container')) {
        setShowProfileMenu(false)
      }
    }
    document.addEventListener('click', handleClickOutside)
    return () => document.removeEventListener('click', handleClickOutside)
  }, [showProfileMenu])

  // Continuous-tracking state
  const [isTracking, setIsTracking] = useState(localStorage.getItem('manual_tracking') === 'true')
  const [trackingToast, setTrackingToast] = useState(null)   // { message, type: 'safe'|'danger' }
  const lastCoordsRef   = useRef(null)

  const mapRef = useRef(null)
  const mapInstanceRef = useRef(null)
  const markerRef = useRef(null)

  // Initialize Leaflet map
  useEffect(() => {
    const initMap = () => {
      if (!window.L) return

      const mapContainer = document.getElementById('dashboardMap')
      if (!mapContainer || mapInstanceRef.current) return

      mapInstanceRef.current = window.L.map('dashboardMap').setView([20, 77], 5)

      window.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors',
        maxZoom: 19
      }).addTo(mapInstanceRef.current)

      // Right-click handler
      mapInstanceRef.current.on('contextmenu', (e) => {
        if (e.originalEvent) e.originalEvent.preventDefault()
        handleMapClick(e.latlng.lat, e.latlng.lng)
      })

      // Left-click handler
      mapInstanceRef.current.on('click', (e) => {
        handleMapClick(e.latlng.lat, e.latlng.lng)
      })

      setMapReady(true)
    }

    // Load Leaflet JS if not loaded
    if (!window.L) {
      const script = document.createElement('script')
      script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js'
      script.async = true
      script.onload = () => setTimeout(initMap, 100)
      document.head.appendChild(script)
    } else {
      setTimeout(initMap, 100)
    }

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove()
        mapInstanceRef.current = null
      }
    }
  }, [])

  // Reverse geocode
  const reverseGeocode = async (lat, lon) => {
    try {
      const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}`)
      const data = await res.json()
      return data.address?.city || data.address?.town || data.address?.village ||
        data.address?.county || data.address?.district || data.address?.state || 'Selected Location'
    } catch {
      return 'Selected Location'
    }
  }

  // Handle map click
  const handleMapClick = async (lat, lng) => {
    while (lng > 180) lng -= 360
    while (lng < -180) lng += 360
    if (isNaN(lat) || isNaN(lng) || lat < -90 || lat > 90) return

    setLoading(true)
    const placeName = await reverseGeocode(lat, lng)
    setLocationInput(placeName)
    updateMapMarker(lat, lng, placeName)
    await fetchPrediction(lat, lng, placeName)
  }

  // Update map marker
  const updateMapMarker = (lat, lon, name) => {
    if (!mapInstanceRef.current) return

    mapInstanceRef.current.setView([lat, lon], 12)

    if (markerRef.current) {
      mapInstanceRef.current.removeLayer(markerRef.current)
    }

    markerRef.current = window.L.marker([lat, lon])
      .bindPopup(`<b>${name}</b><br>Lat: ${lat.toFixed(4)}<br>Lon: ${lon.toFixed(4)}`)
      .addTo(mapInstanceRef.current)
      .openPopup()

    setActiveMonitoring({ name, status: 'Analyzing...' })
  }

  // Fetch prediction from backend
  const fetchPrediction = async (lat, lon, locName) => {
    setLoading(true)
    try {
      const response = await fetch(`${API_BASE_URL}/api/predict`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ lat, lon, location_name: locName })
      })

      if (!response.ok) throw new Error(`Server error: ${response.status}`)

      const text = await response.text()
      if (text.includes('<!DOCTYPE') || text.includes('<html')) {
        throw new Error('Server returned HTML instead of JSON')
      }

      const data = JSON.parse(text)
      setPredictionData(data)
      setLocationName(locName)
      setShowResults(true)

      // Update monitoring status based on risk
      const risk = data.risk || 'Unknown'
      let status = 'Stable'
      if (risk.toLowerCase().includes('high') || risk.toLowerCase().includes('danger')) status = 'High Risk'
      else if (risk.toLowerCase().includes('moderate') || risk.toLowerCase().includes('medium')) status = 'Moderate'
      else if (risk.toLowerCase().includes('low')) status = 'Low Risk'
      setActiveMonitoring({ name: locName, status })

      let markerColor = 'green'
      if (status === 'High Risk') markerColor = 'red'
      else if (status === 'Moderate') markerColor = 'yellow'

      if (markerRef.current && mapInstanceRef.current) {
        const customIcon = window.L.icon({
          iconUrl: `https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-${markerColor}.png`,
          shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
          iconSize: [25, 41],
          iconAnchor: [12, 41],
          popupAnchor: [1, -34],
          shadowSize: [41, 41]
        })
        markerRef.current.setIcon(customIcon)
        const isLandslide = data.landslide && data.landslide !== 'Nil'
        markerRef.current.setPopupContent(`
          <div style="font-family: sans-serif; min-width: 150px;">
            <strong style="display:block; margin-bottom: 4px;">Location: ${locName}</strong>
            Risk Status: ${isLandslide ? 'Landslide Risk' : 'Flood Risk'}<br/>
            Risk Level: <b style="color: ${markerColor === 'yellow' ? '#d9a400' : markerColor};">${data.risk}</b>
          </div>
        `)
      }

      localStorage.setItem('latest_tracking_data', JSON.stringify({
         lat, lon, 
         location_name: locName, 
         risk_status: (data.landslide && data.landslide !== 'Nil') ? 'Landslide Risk' : 'Flood Risk', 
         risk_level: data.risk,
         markerColor
      }))
    } catch (error) {
      console.error('Prediction error:', error)
      alert('❌ Failed to fetch prediction: ' + error.message)
    } finally {
      setLoading(false)
    }
  }

  // Search place by name
  const searchPlace = async () => {
    if (!locationInput.trim()) {
      alert('❌ Please enter a place name')
      return
    }

    setLoading(true)
    try {
      const response = await fetch(`${API_BASE_URL}/api/search-location?q=${encodeURIComponent(locationInput.trim())}`)
      if (!response.ok) throw new Error(`Server error: ${response.status}`)

      const text = await response.text()
      if (text.includes('<!DOCTYPE') || text.includes('<html')) {
        throw new Error('Server returned HTML instead of JSON')
      }

      const data = JSON.parse(text)
      if (!data.success) {
        alert(`❌ ${data.error || 'Location not found'}\n\nTry:\n- Using full place name\n- Using "Track My Location"`)
        setLoading(false)
        return
      }

      setLocationInput(data.display_name || locationInput)
      updateMapMarker(data.lat, data.lon, data.display_name || locationInput)
      await fetchPrediction(data.lat, data.lon, data.display_name || locationInput)
    } catch (error) {
      console.error('Search error:', error)
      alert('❌ Error searching location: ' + error.message)
      setLoading(false)
    }
  }

  // ── Show a dismissible toast with the tracking alert message ──────────────
  const showTrackingToast = (message, isAlert) => {
    setTrackingToast({ message, type: isAlert ? 'danger' : 'safe' })
    // Auto-dismiss after 8 seconds
    setTimeout(() => setTrackingToast(null), 8000)
  }

  // ── Ping /track-location backend with latest GPS coords ───────────────────
  const pingTrackingBackend = async (lat, lon) => {
    if (!user) return
    try {
      const res = await fetch(`${API_BASE_URL}/track-location`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user_id: user.username || user.id || 'guest', latitude: lat, longitude: lon })
      })
      if (!res.ok) return
      const data = await res.json()
      if (data.status === 'success') {
        showTrackingToast(data.message, data.alert)
        const status = data.alert ? 'High Risk' : (data.risk_level === 'Low' ? 'Low Risk' : 'Moderate')
        setActiveMonitoring(prev => ({ ...prev, status }))

        let markerColor = 'green'
        if (data.risk_level === 'High') markerColor = 'red'
        else if (data.risk_level === 'Medium' || data.risk_level === 'Moderate') markerColor = 'yellow'

        if (markerRef.current && mapInstanceRef.current) {
          const customIcon = window.L.icon({
            iconUrl: `https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-${markerColor}.png`,
            shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
            iconSize: [25, 41],
            iconAnchor: [12, 41],
            popupAnchor: [1, -34],
            shadowSize: [41, 41]
          })
          markerRef.current.setIcon(customIcon)
          markerRef.current.setPopupContent(`
            <div style="font-family: sans-serif; min-width: 150px;">
              <strong style="display:block; margin-bottom: 4px;">Location: ${data.location_name}</strong>
              Risk Status: ${data.risk_status}<br/>
              Risk Level: <b style="color: ${markerColor === 'yellow' ? '#d9a400' : markerColor};">${data.risk_level}</b>
            </div>
          `)
        }

        localStorage.setItem('latest_tracking_data', JSON.stringify({
          lat, lon, 
          location_name: data.location_name, 
          risk_status: data.risk_status, 
          risk_level: data.risk_level,
          markerColor
        }))
      }
    } catch (_) { /* silent – tracking is best-effort */ }
  }

  // ── Stop continuous tracking ───────────────────────────────────────────────
  const stopTracking = useCallback(() => {
    if (window.__globalWatchId !== undefined && window.__globalWatchId !== null) {
      navigator.geolocation.clearWatch(window.__globalWatchId)
      window.__globalWatchId = null
    }
    if (window.__globalIntervalId) { 
      clearInterval(window.__globalIntervalId)
      window.__globalIntervalId = null 
    }
    lastCoordsRef.current = null
    setIsTracking(false)
    localStorage.setItem('manual_tracking', 'false');
    setTrackingToast(null)
    setLocationInput(prev => prev ? prev.replace(' (Live)', '') : '')
    setActiveMonitoring(prev => ({ ...prev, name: prev.name.replace(' (Live)', ''), status: 'Stable' }))
    
    // Also update the marker text to remove '(Live)' if it exists
    if (markerRef.current && mapInstanceRef.current) {
      const popup = markerRef.current.getPopup();
      if (popup) {
        let content = popup.getContent();
        if (typeof content === 'string') {
          content = content.replace(' (Live)', '');
          markerRef.current.setPopupContent(content);
        }
      }
    }
  }, [])

  // ── Cleanup on unmount ────────────────────────────────────────────────────
  useEffect(() => {
    return () => {
      window.__activeHomeMounted = false;
      // Do NOT clear tracking if we navigate to Map. We want it running in the background globally.
    }
  }, [])

  // Auto-resume tracking logic if it was enabled before component remount
  useEffect(() => {
    window.__activeHomeMounted = true;
    window.__handleBackgroundLocation = async (lat, lon) => {
      lastCoordsRef.current = { latitude: lat, longitude: lon }
      window.__lastBackgroundCoords = { latitude: lat, longitude: lon }
      if (window.__activeHomeMounted) {
        updateMapMarker(lat, lon, `Live Location`)
        await pingTrackingBackend(lat, lon)
      } else {
        // Just ping backend silently if Home is not mounted
        try {
          // Minimal fetch without React state updates
          const userIdStr = user?.username || user?.id || 'guest';
          fetch(`${API_BASE_URL}/track-location`, {
             method: 'POST',
             headers: { 'Content-Type': 'application/json' },
             body: JSON.stringify({ user_id: userIdStr, latitude: lat, longitude: lon })
          }).catch(()=>{});
        } catch(e) {}
      }
    };

    if (localStorage.getItem('manual_tracking') === 'true' && !window.__globalIntervalId) {
      getUserLocation(true) // Silently start globally if not already running
    } else if (localStorage.getItem('manual_tracking') === 'true') {
      setIsTracking(true) // Just sync the button state
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user])

  // ── Start continuous GPS tracking (watchPosition + 5-min interval + 24h cap)
  const getUserLocation = (silentResume = false) => {
    if (!navigator.geolocation) {
      alert('❌ Geolocation not supported by your browser')
      return
    }

    // If already tracking and we're NOT silently resuming, stop it (toggle behaviour)
    if (isTracking && !silentResume) { 
      localStorage.setItem('manual_tracking', 'false'); 
      stopTracking(); 
      return 
    }

    localStorage.setItem('manual_tracking', 'true');

    setLoading(true)

    // Success handler — called once we have coords (from either attempt)
    const onPositionSuccess = async (position) => {
      const { latitude, longitude } = position.coords
      lastCoordsRef.current = { latitude, longitude }
      const placeName = await reverseGeocode(latitude, longitude)
      setLocationInput(`${placeName} (Live)`)
      updateMapMarker(latitude, longitude, `${placeName} (Live)`)
      await fetchPrediction(latitude, longitude, `${placeName} (Live)`)
      await pingTrackingBackend(latitude, longitude)
      setIsTracking(true)

      // watchPosition – fires whenever device moves
      if (window.__globalWatchId === undefined || window.__globalWatchId === null) {
        window.__globalWatchId = navigator.geolocation.watchPosition(
          (pos) => {
            const { latitude: lat, longitude: lon } = pos.coords
            if (window.__handleBackgroundLocation) {
              window.__handleBackgroundLocation(lat, lon)
            }
          },
          (err) => console.warn('watchPosition error:', err.message),
          { enableHighAccuracy: false, maximumAge: 60000, timeout: 30000 }
        )
      }

      // Interval – ping backend every 5 minutes even without movement
      if (!window.__globalIntervalId) {
        window.__globalIntervalId = setInterval(() => {
          const coords = lastCoordsRef.current || (window.__lastBackgroundCoords)
          if (coords && window.__handleBackgroundLocation) {
             window.__handleBackgroundLocation(coords.latitude, coords.longitude)
          }
        }, 5 * 60 * 1000)
      }
    }

    // Try high-accuracy first (GPS); if it times out, retry with low accuracy (WiFi/IP)
    navigator.geolocation.getCurrentPosition(
      onPositionSuccess,
      () => {
        // Fallback: low accuracy (WiFi / IP-based) with longer timeout
        navigator.geolocation.getCurrentPosition(
          onPositionSuccess,
          (error) => {
            alert('❌ Could not get location. Please allow location access in your browser settings and try again.\n\nDetails: ' + error.message)
            setLoading(false)
          },
          { enableHighAccuracy: false, timeout: 30000, maximumAge: 300000 }
        )
      },
      { enableHighAccuracy: true, timeout: 15000 }
    )
  }

  // Handle Enter key in search
  const handleKeyPress = (e) => {
    if (e.key === 'Enter') searchPlace()
  }

  // Risk color helpers
  const getRiskColor = (risk) => {
    if (!risk) return 'text-outline'
    const r = risk.toLowerCase()
    if (r.includes('high') || r.includes('danger') || r.includes('severe')) return 'text-error'
    if (r.includes('moderate') || r.includes('medium')) return 'text-secondary'
    if (r.includes('low')) return 'text-tertiary'
    return 'text-primary'
  }

  const getStatusColor = (status) => {
    if (status === 'High Risk') return 'text-error'
    if (status === 'Moderate') return 'text-secondary'
    if (status === 'Low Risk' || status === 'Stable') return 'text-tertiary'
    return 'text-primary'
  }

  const getStatusDotColor = (status) => {
    if (status === 'High Risk') return 'bg-error'
    if (status === 'Moderate') return 'bg-secondary'
    if (status === 'Low Risk' || status === 'Stable') return 'bg-tertiary'
    return 'bg-primary'
  }

  return (
    <div className="bg-surface text-on-surface min-h-screen" style={{ fontFamily: "'Inter', sans-serif" }}>
      {/* ── Tracking Toast Notification ── */}
      {trackingToast && (
        <div
          className={`fixed top-20 right-6 z-[99999] flex items-start gap-3 px-5 py-4 rounded-2xl shadow-2xl max-w-sm animate-[slideInRight_0.35s_ease-out] ${
            trackingToast.type === 'danger'
              ? 'bg-error text-on-error'
              : 'bg-tertiary text-on-tertiary'
          }`}
          style={{ backdropFilter: 'blur(12px)' }}
        >
          <span className="material-symbols-outlined text-2xl mt-0.5" style={{ fontVariationSettings: "'FILL' 1" }}>
            {trackingToast.type === 'danger' ? 'warning' : 'check_circle'}
          </span>
          <div className="flex-1">
            <p className="font-headline font-bold text-sm leading-tight">
              {trackingToast.type === 'danger' ? 'Risk Alert' : 'Safe Zone'}
            </p>
            <p className="text-xs opacity-90 mt-1 font-body">{trackingToast.message}</p>
          </div>
          <button
            onClick={() => setTrackingToast(null)}
            className="opacity-70 hover:opacity-100 transition-opacity text-lg leading-none"
          >✕</button>
        </div>
      )}
      {/* TopNavBar */}
      <header className="bg-[#f4f6ff] sticky top-0 z-50 shadow-[0_12px_32px_rgba(36,47,65,0.06)] border-b border-outline-variant/15">
        <div className="flex justify-between items-center w-full px-6 py-4 max-w-screen-2xl mx-auto">
          <div className="flex items-center gap-8">
            <span className="text-2xl font-black bg-gradient-to-r from-[#00666c] to-[#76eef9] bg-clip-text text-transparent font-headline tracking-tight">
              FloodGuard India
            </span>
            <nav className="hidden md:flex gap-6 items-center">
              <a className="font-headline font-bold tracking-tight text-[#00666c] border-b-2 border-[#00666c] pb-1 cursor-pointer" href="#">Dashboard</a>
              <a className="font-headline font-bold tracking-tight text-[#242f41] hover:text-[#00666c] transition-colors cursor-pointer"
                onClick={() => {
                  const mapSection = document.getElementById('dashboardMap')
                  if (mapSection) mapSection.scrollIntoView({ behavior: 'smooth' })
                }}>Map</a>
              <a className="font-headline font-bold tracking-tight text-[#242f41] hover:text-[#00666c] transition-colors cursor-pointer"
                onClick={() => {
                  if (showResults) {
                    const resultsSection = document.getElementById('resultsSection')
                    if (resultsSection) resultsSection.scrollIntoView({ behavior: 'smooth' })
                  } else {
                    alert('Search a location first to see results.')
                  }
                }}>Results</a>
              <a className="font-headline font-bold tracking-tight text-[#242f41] hover:text-[#00666c] transition-colors cursor-pointer" href="#">Alerts</a>
              <a className="font-headline font-bold tracking-tight text-[#242f41] hover:text-[#00666c] transition-colors cursor-pointer"
                onClick={() => navigate('/logs')}>📋 Logs</a>
            </nav>
          </div>
          <div className="flex items-center gap-4">
            <div className="hidden lg:flex items-center gap-2 px-4 py-2 bg-surface-container-low rounded-xl">
              <span className="material-symbols-outlined text-outline">search</span>
              <input
                className="bg-transparent border-none focus:ring-0 text-sm w-48 font-body"
                placeholder="Quick search..."
                type="text"
                value={locationInput}
                onChange={(e) => setLocationInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter') searchPlace() }}
              />
            </div>
            <button className="bg-error text-on-error px-4 py-2 rounded-xl font-headline font-bold text-sm flex items-center gap-2 hover:bg-error-dim transition-colors active:scale-95 duration-150">
              <span className="material-symbols-outlined text-lg" style={{ fontVariationSettings: "'FILL' 1" }}>emergency</span>
              Emergency Call
            </button>
            <div className="flex items-center gap-2">
              <button className="p-2 hover:bg-[#ecf1ff] rounded-md transition-all text-[#242f41]">
                <span className="material-symbols-outlined">notifications</span>
              </button>
              <button className="p-2 hover:bg-[#ecf1ff] rounded-md transition-all text-[#242f41]">
                <span className="material-symbols-outlined">settings</span>
              </button>
              {user && (
                <div className="relative flex items-center gap-2 ml-2" id="profile-dropdown-container">
                  <div className="w-10 h-10 rounded-full overflow-hidden bg-primary-container flex items-center justify-center text-on-primary-container font-headline font-bold text-lg cursor-pointer transition-transform hover:scale-105"
                    title={`Logged in as ${user.username}`}
                    onClick={() => setShowProfileMenu(prev => !prev)}>
                    {user.username?.charAt(0).toUpperCase() || 'U'}
                  </div>
                  
                  {showProfileMenu && (
                    <div className="absolute top-12 right-0 mt-2 w-56 bg-surface-container-lowest border border-outline-variant/20 rounded-xl shadow-2xl overflow-hidden z-[9999] animate-[slideDown_0.2s_ease-out]">
                      <div className="px-5 py-4 border-b border-outline-variant/10 bg-surface-container-low/50">
                        <p className="text-xs font-bold text-primary uppercase tracking-wider mb-1">Profile</p>
                        <p className="text-sm font-headline font-bold text-on-surface truncate">{user.username}</p>
                      </div>
                      <div className="py-2">
                        <button 
                          className={`w-full text-left px-5 py-3 text-sm flex items-center gap-3 transition-colors ${theme === 'dark' ? 'bg-primary/10 text-primary font-bold' : 'text-on-surface hover:bg-surface-container-low'}`}
                          onClick={() => { setTheme('dark'); setShowProfileMenu(false); }}
                        >
                          <span className="material-symbols-outlined text-lg">dark_mode</span> Dark Theme
                        </button>
                        <button 
                          className={`w-full text-left px-5 py-3 text-sm flex items-center gap-3 transition-colors ${theme === 'light' ? 'bg-primary/10 text-primary font-bold' : 'text-on-surface hover:bg-surface-container-low'}`}
                          onClick={() => { setTheme('light'); setShowProfileMenu(false); }}
                        >
                          <span className="material-symbols-outlined text-lg">light_mode</span> Light Theme
                        </button>
                      </div>
                      <div className="border-t border-outline-variant/10 py-2">
                        <button 
                          className="w-full text-left px-5 py-3 text-sm flex items-center gap-3 text-error hover:bg-error/10 transition-colors font-bold"
                          onClick={() => { setShowProfileMenu(false); onLogout(); }}
                        >
                          <span className="material-symbols-outlined text-lg">logout</span> Logout
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-screen-2xl mx-auto px-6 py-12">
        {/* Hero Input Section */}
        <section className="mb-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-7 space-y-8">
              <h1 className="text-[3.5rem] leading-[1.1] font-headline font-extrabold text-on-surface" style={{ letterSpacing: '-0.02em' }}>
                Your Intelligence Against <br />
                <span className="text-primary">Environmental Risk</span>
              </h1>
              <p className="text-xl font-body text-on-surface-variant max-w-2xl leading-relaxed">
                Assess real-time flood and landslide threats across the Indian subcontinent with high-precision sensory data and chromatic risk mapping.
              </p>

              {/* Search Input */}
              <div className="bg-surface-container-low p-2 rounded-2xl flex flex-col md:flex-row gap-2 shadow-[0_12px_32px_rgba(36,47,65,0.04)]">
                <div className="flex-grow flex items-center px-4 gap-3 bg-surface-container-lowest rounded-xl border-b-2 border-outline-variant/30 focus-within:border-primary transition-all">
                  <span className="material-symbols-outlined text-primary">location_on</span>
                  <input
                    className="w-full py-4 bg-transparent border-none focus:ring-0 text-lg font-body placeholder:text-outline/60"
                    placeholder="Enter a location across India"
                    type="text"
                    id="placeName"
                    value={locationInput}
                    onChange={(e) => setLocationInput(e.target.value)}
                    onKeyDown={handleKeyPress}
                  />
                </div>
                <button
                  onClick={searchPlace}
                  disabled={loading}
                  className="bg-gradient-to-br from-primary to-primary-container text-on-primary-container px-8 py-4 rounded-xl font-headline font-bold text-lg hover:brightness-110 active:scale-95 transition-all disabled:opacity-50"
                >
                  {loading ? 'Searching...' : 'Check Place'}
                </button>
              </div>

              <div className="flex flex-wrap gap-4">
                <button
                  onClick={() => getUserLocation()}
                  disabled={loading}
                  className={`flex items-center gap-3 px-6 py-4 rounded-xl font-headline font-extrabold text-lg shadow-[0_8px_24px_rgba(0,102,108,0.15)] hover:scale-[1.02] active:scale-95 transition-all disabled:opacity-50 group ${
                    isTracking
                      ? 'bg-primary-container text-on-primary-container hover:bg-error hover:text-on-error hover:shadow-error/30'
                      : 'bg-primary-container text-on-primary-container'
                  }`}
                >
                  <span className="material-symbols-outlined text-2xl" style={{ fontVariationSettings: "'FILL' 1" }}>
                    {isTracking ? 'my_location' : 'my_location'}
                  </span>
                  {isTracking ? (
                    <>
                      <span className="group-hover:hidden flex items-center gap-2">
                        Tracking Continuously
                        <span className="w-2 h-2 bg-primary rounded-full animate-pulse ml-1"></span>
                      </span>
                      <span className="hidden group-hover:inline">
                        Stop Tracking
                      </span>
                    </>
                  ) : (
                    'Track My Location'
                  )}
                </button>
                <button
                  onClick={() => navigate('/map')}
                  className="flex items-center gap-3 px-6 py-4 rounded-xl font-headline font-extrabold text-lg bg-surface-container-lowest border-2 border-primary text-primary hover:bg-primary hover:text-white shadow-[0_8px_24px_rgba(0,102,108,0.15)] hover:scale-[1.02] active:scale-95 transition-all"
                >
                  <span className="material-symbols-outlined text-2xl" style={{ fontVariationSettings: "'FILL' 1" }}>map</span>
                  View Map
                </button>
                <div className="flex items-center gap-2 text-on-surface-variant px-4">
                  <span className="material-symbols-outlined text-tertiary">verified_user</span>
                  <span className="text-sm font-label font-bold tracking-wider uppercase">Secure Data Access</span>
                </div>
              </div>
            </div>

            {/* Map Preview */}
            <div className="lg:col-span-5 relative">
              <div className="absolute inset-0 bg-gradient-to-tr from-primary/10 to-transparent rounded-[2rem] -rotate-3 scale-105 -z-10"></div>
              <div className="bg-surface-container-lowest rounded-[2rem] overflow-hidden shadow-2xl relative">
                <div className="w-full" style={{ height: '480px' }}>
                  <div id="dashboardMap" className="w-full h-full rounded-[2rem]" style={{ zIndex: 1 }}></div>
                  <div className="absolute bottom-6 left-6 right-6 p-6 backdrop-blur-md bg-surface-container-lowest/70 rounded-2xl border border-white/20" style={{ zIndex: 1000 }}>
                    <div className="flex justify-between items-end">
                      <div>
                        <p className="text-xs font-label font-bold text-primary uppercase tracking-[0.1em] mb-1">Active Monitoring</p>
                        <h3 className="text-2xl font-headline font-bold text-on-surface">{activeMonitoring.name}</h3>
                      </div>
                      <div className={`flex items-center gap-1 ${getStatusColor(activeMonitoring.status)}`}>
                        <div className={`w-3 h-3 ${getStatusDotColor(activeMonitoring.status)} rounded-full animate-pulse`}></div>
                        <span className="text-sm font-bold">{activeMonitoring.status}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Loading Overlay */}
        {loading && (
          <div className="fixed inset-0 bg-on-surface/20 backdrop-blur-sm flex items-center justify-center z-[9999]">
            <div className="bg-surface-container-lowest p-8 rounded-2xl shadow-2xl flex flex-col items-center gap-4">
              <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
              <p className="font-headline font-bold text-on-surface">Analyzing Risk Data...</p>
            </div>
          </div>
        )}

        {/* Results Section */}
        {showResults && predictionData && (
          <section id="resultsSection" className="mb-16 animate-[fadeIn_0.5s_ease-out]">
            <div className="space-y-6">
              <div className="flex items-end justify-between">
                <div className="space-y-2">
                  <span className="text-xs font-label font-bold text-primary uppercase tracking-[0.2em]">Analysis Complete</span>
                  <h2 className="text-[1.75rem] font-headline font-bold text-on-surface">
                    Prediction Results — {locationName}
                  </h2>
                </div>
                <button
                  onClick={() => setShowResults(false)}
                  className="text-sm font-bold text-outline hover:text-on-surface transition-colors"
                >
                  ✕ Close
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {/* Flood Risk */}
                <div className="bg-surface-container-lowest p-6 rounded-2xl border border-outline-variant/10 shadow-[0_8px_24px_rgba(36,47,65,0.04)]">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-12 h-12 bg-primary-container flex items-center justify-center rounded-xl">
                      <span className="material-symbols-outlined text-primary text-2xl" style={{ fontVariationSettings: "'FILL' 1" }}>water_drop</span>
                    </div>
                    <span className="font-label font-bold text-on-surface-variant text-sm uppercase tracking-wider">Flood Risk</span>
                  </div>
                  <p className={`text-3xl font-headline font-extrabold ${getRiskColor(predictionData.risk)}`}>
                    {predictionData.risk || 'N/A'}
                  </p>
                </div>

                {/* Landslide Risk */}
                <div className="bg-surface-container-lowest p-6 rounded-2xl border border-outline-variant/10 shadow-[0_8px_24px_rgba(36,47,65,0.04)]">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-12 h-12 bg-secondary-container flex items-center justify-center rounded-xl">
                      <span className="material-symbols-outlined text-secondary text-2xl" style={{ fontVariationSettings: "'FILL' 1" }}>landscape</span>
                    </div>
                    <span className="font-label font-bold text-on-surface-variant text-sm uppercase tracking-wider">Landslide</span>
                  </div>
                  <p className={`text-3xl font-headline font-extrabold ${getRiskColor(predictionData.landslide)}`}>
                    {predictionData.landslide || 'Nil'}
                  </p>
                </div>

                {/* Rainfall */}
                <div className="bg-surface-container-lowest p-6 rounded-2xl border border-outline-variant/10 shadow-[0_8px_24px_rgba(36,47,65,0.04)]">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-12 h-12 bg-primary-container flex items-center justify-center rounded-xl">
                      <span className="material-symbols-outlined text-primary text-2xl" style={{ fontVariationSettings: "'FILL' 1" }}>rainy</span>
                    </div>
                    <span className="font-label font-bold text-on-surface-variant text-sm uppercase tracking-wider">Rainfall</span>
                  </div>
                  <p className="text-3xl font-headline font-extrabold text-on-surface">
                    {predictionData.rainfall || 0} <span className="text-lg text-on-surface-variant">cm</span>
                  </p>
                  <p className="text-sm text-on-surface-variant mt-1">{predictionData.rainfall_category || ''}</p>
                </div>

                {/* Weather */}
                <div className="bg-surface-container-lowest p-6 rounded-2xl border border-outline-variant/10 shadow-[0_8px_24px_rgba(36,47,65,0.04)]">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-12 h-12 bg-tertiary-container flex items-center justify-center rounded-xl">
                      <span className="material-symbols-outlined text-tertiary text-2xl" style={{ fontVariationSettings: "'FILL' 1" }}>thermostat</span>
                    </div>
                    <span className="font-label font-bold text-on-surface-variant text-sm uppercase tracking-wider">Weather</span>
                  </div>
                  <p className="text-3xl font-headline font-extrabold text-on-surface">
                    {predictionData.temperature || 0}<span className="text-lg text-on-surface-variant">°C</span>
                  </p>
                  <p className="text-sm text-on-surface-variant mt-1">Humidity: {predictionData.humidity || 0}%</p>
                </div>
              </div>

              {/* Recommendation */}
              {predictionData.recommendation && (
                <div className="bg-surface-container-low p-6 rounded-2xl border border-outline-variant/10">
                  <div className="flex items-start gap-3">
                    <span className="material-symbols-outlined text-primary mt-1" style={{ fontVariationSettings: "'FILL' 1" }}>tips_and_updates</span>
                    <div>
                      <p className="font-headline font-bold text-on-surface mb-1">Recommendation</p>
                      <p className="text-on-surface-variant font-body leading-relaxed">{predictionData.recommendation}</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </section>
        )}

        {/* Assessment Grid */}
        <section className="space-y-8">
          <div className="flex items-end justify-between">
            <div className="space-y-2">
              <span className="text-xs font-label font-bold text-primary uppercase tracking-[0.2em]">Risk Parameters</span>
              <h2 className="text-[1.75rem] font-headline font-bold text-on-surface">Flood &amp; Landslide Assessment</h2>
            </div>
            <div className="flex gap-2">
              <span className="bg-surface-container-highest px-3 py-1 rounded-full text-xs font-label font-bold text-on-surface">All Regions</span>
              <span className="bg-surface-container-low px-3 py-1 rounded-full text-xs font-label font-medium text-on-surface-variant">Live Sensors</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {/* Flood Risk Card */}
            <div
              className="bg-primary-container p-8 rounded-[2rem] flex flex-col justify-between min-h-[320px] shadow-[0_20px_40px_rgba(0,102,108,0.08)] group hover:-translate-y-1 transition-transform cursor-pointer"
              onClick={() => {
                const input = document.getElementById('placeName')
                if (input) input.focus()
              }}
            >
              <div className="space-y-4">
                <div className="w-16 h-16 bg-on-primary-fixed flex items-center justify-center rounded-2xl text-primary-fixed">
                  <span className="material-symbols-outlined text-4xl" style={{ fontVariationSettings: "'FILL' 1" }}>water_drop</span>
                </div>
                <h3 className="text-2xl font-headline font-extrabold text-on-primary-container">Hydrological Stability</h3>
                <p className="text-on-primary-container/80 leading-relaxed font-body">Real-time water level monitoring and surge prediction modeling based on current precipitation.</p>
              </div>
              <div className="pt-6 flex items-center justify-between border-t border-on-primary-container/10">
                <span className="text-sm font-bold font-label uppercase tracking-widest text-on-primary-container">Check Status</span>
                <span className="material-symbols-outlined text-on-primary-container group-hover:translate-x-1 transition-transform">arrow_forward</span>
              </div>
            </div>

            {/* Landslide Risk Card */}
            <div
              className="bg-secondary-container p-8 rounded-[2rem] flex flex-col justify-between min-h-[320px] shadow-[0_20px_40px_rgba(140,74,0,0.08)] group hover:-translate-y-1 transition-transform cursor-pointer"
              onClick={() => {
                const input = document.getElementById('placeName')
                if (input) input.focus()
              }}
            >
              <div className="space-y-4">
                <div className="w-16 h-16 bg-on-secondary-fixed flex items-center justify-center rounded-2xl text-secondary-fixed">
                  <span className="material-symbols-outlined text-4xl" style={{ fontVariationSettings: "'FILL' 1" }}>landscape</span>
                </div>
                <h3 className="text-2xl font-headline font-extrabold text-on-secondary-container">Terrain Integrity</h3>
                <p className="text-on-secondary-container/80 leading-relaxed font-body">Geological stress detection and soil moisture analysis for landslide prevention in high-slope areas.</p>
              </div>
              <div className="pt-6 flex items-center justify-between border-t border-on-secondary-container/10">
                <span className="text-sm font-bold font-label uppercase tracking-widest text-on-secondary-container">View Metrics</span>
                <span className="material-symbols-outlined text-on-secondary-container group-hover:translate-x-1 transition-transform">arrow_forward</span>
              </div>
            </div>

            {/* Safety Zone Card */}
            <div className="bg-tertiary-container p-8 rounded-[2rem] flex flex-col justify-between min-h-[320px] shadow-[0_20px_40px_rgba(0,106,44,0.08)] group hover:-translate-y-1 transition-transform cursor-pointer">
              <div className="space-y-4">
                <div className="w-16 h-16 bg-on-tertiary-fixed flex items-center justify-center rounded-2xl text-tertiary-fixed">
                  <span className="material-symbols-outlined text-4xl" style={{ fontVariationSettings: "'FILL' 1" }}>health_and_safety</span>
                </div>
                <h3 className="text-2xl font-headline font-extrabold text-on-tertiary-container">Safe Zones &amp; Protocols</h3>
                <p className="text-on-tertiary-container/80 leading-relaxed font-body">Validated evacuation routes and nearest emergency shelters identified by municipal authorities.</p>
              </div>
              <div className="pt-6 flex items-center justify-between border-t border-on-tertiary-container/10">
                <span className="text-sm font-bold font-label uppercase tracking-widest text-on-tertiary-container">Locate Shelters</span>
                <span className="material-symbols-outlined text-on-tertiary-container group-hover:translate-x-1 transition-transform">arrow_forward</span>
              </div>
            </div>
          </div>
        </section>

        {/* Asymmetric Data Section */}
        <section className="mt-24">
          <div className="flex flex-col lg:flex-row gap-12 items-stretch">
            <div className="lg:w-1/3 bg-surface-container-low rounded-[2rem] p-10 flex flex-col justify-center">
              <h2 className="text-4xl font-headline font-extrabold text-on-surface mb-6 leading-tight">National Risk <br /> Overview</h2>
              <p className="text-on-surface-variant font-body mb-8">Current state of environmental hazards across major Indian climatic zones monitored by the Chromatic Guardian system.</p>
              <div className="space-y-6">
                <div className="flex items-center gap-4">
                  <span className="text-3xl font-headline font-black text-primary">84</span>
                  <div className="flex-grow">
                    <div className="flex justify-between mb-1">
                      <span className="text-xs font-label font-bold uppercase tracking-wider">Active Sensors</span>
                      <span className="text-xs font-bold text-tertiary">98% Online</span>
                    </div>
                    <div className="h-2 bg-outline-variant/20 rounded-full overflow-hidden">
                      <div className="h-full bg-primary" style={{ width: '98%' }}></div>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-3xl font-headline font-black text-secondary">12</span>
                  <div className="flex-grow">
                    <div className="flex justify-between mb-1">
                      <span className="text-xs font-label font-bold uppercase tracking-wider">Watch Areas</span>
                      <span className="text-xs font-bold text-secondary">Pre-Alert</span>
                    </div>
                    <div className="h-2 bg-outline-variant/20 rounded-full overflow-hidden">
                      <div className="h-full bg-secondary" style={{ width: '45%' }}></div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:w-2/3 grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="bg-surface-container-lowest p-8 rounded-[2rem] flex flex-col justify-between border border-outline-variant/10">
                <div>
                  <span className="material-symbols-outlined text-primary-dim mb-4">cloud_sync</span>
                  <h4 className="text-xl font-headline font-bold text-on-surface">Satellite Integration</h4>
                  <p className="text-sm text-on-surface-variant mt-2 font-body">Hourly spectral imagery updates from ISRO datasets for atmospheric water vapor analysis.</p>
                </div>
                <button className="mt-8 text-sm font-bold text-primary flex items-center gap-2 hover:underline">
                  Explore data methodology
                </button>
              </div>
              <div className="bg-surface-container-lowest p-8 rounded-[2rem] flex flex-col justify-between border border-outline-variant/10">
                <div>
                  <span className="material-symbols-outlined text-secondary-dim mb-4">analytics</span>
                  <h4 className="text-xl font-headline font-bold text-on-surface">Predictive Modeling</h4>
                  <p className="text-sm text-on-surface-variant mt-2 font-body">Our proprietary AI calculates flood probabilities with 94% accuracy for next 24-hour windows.</p>
                </div>
                <button className="mt-8 text-sm font-bold text-primary flex items-center gap-2 hover:underline">
                  View case studies
                </button>
              </div>
              <div className="bg-surface-container-lowest p-8 rounded-[2rem] flex flex-col justify-between border border-outline-variant/10">
                <div>
                  <span className="material-symbols-outlined text-tertiary-dim mb-4">broadcast_on_home</span>
                  <h4 className="text-xl font-headline font-bold text-on-surface">Community Alerts</h4>
                  <p className="text-sm text-on-surface-variant mt-2 font-body">Direct-to-mobile SMS broadcasts for immediate risk areas, ensuring zero lag in communication.</p>
                </div>
                <button className="mt-8 text-sm font-bold text-primary flex items-center gap-2 hover:underline">
                  Setup alerts
                </button>
              </div>
              <div className="bg-surface-container-lowest p-8 rounded-[2rem] flex flex-col justify-between border border-outline-variant/10">
                <div>
                  <span className="material-symbols-outlined text-on-surface-variant mb-4">policy</span>
                  <h4 className="text-xl font-headline font-bold text-on-surface">Policy Compliance</h4>
                  <p className="text-sm text-on-surface-variant mt-2 font-body">All reporting strictly adheres to NDMA (National Disaster Management Authority) standards.</p>
                </div>
                <button className="mt-8 text-sm font-bold text-primary flex items-center gap-2 hover:underline">
                  Read framework
                </button>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="w-full border-t border-[#a2adc4]/15 bg-[#ecf1ff] mt-20">
        <div className="flex flex-col md:flex-row justify-between items-center px-8 py-12 gap-6 w-full max-w-screen-2xl mx-auto">
          <div className="space-y-2">
            <span className="font-headline font-bold text-[#00666c] text-xl">FloodGuard India</span>
            <p className="font-body text-sm text-[#242f41] opacity-80">© 2024 FloodGuard India. Real-time Environmental Intelligence.</p>
          </div>
          <div className="flex flex-wrap justify-center gap-8">
            <a className="font-body text-sm text-[#242f41] opacity-80 hover:opacity-100 transition-opacity hover:text-[#00666c]" href="#">Safety Protocols</a>
            <a className="font-body text-sm text-[#242f41] opacity-80 hover:opacity-100 transition-opacity hover:text-[#00666c]" href="#">Emergency Contacts</a>
            <a className="font-body text-sm text-[#242f41] opacity-80 hover:opacity-100 transition-opacity hover:text-[#00666c]" href="#">Data Methodology</a>
            <a className="font-body text-sm text-[#242f41] opacity-80 hover:opacity-100 transition-opacity hover:text-[#00666c]" href="#">Privacy Policy</a>
          </div>
        </div>
      </footer>
    </div>
  )
}

export default Home
