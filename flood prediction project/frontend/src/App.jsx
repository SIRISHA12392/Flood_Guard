import React, { useState, useEffect, useRef } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Login from './pages/Login'
import Register from './pages/Register'
import Home from './pages/Home'
import Map from './pages/Map'
import Results from './pages/Results'
import Logs from './pages/Logs'
import Loading from './components/Loading'
import { startLocationTracking } from './utils/location'
import { trackLocationAPI } from './services/api'
import './index.css'

// Configure API base URL (Vite uses import.meta.env, not process.env)
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000'
window.__API_BASE_URL__ = API_BASE_URL

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const stopTrackingRef = useRef(null)   // holds the clearWatch cleanup fn

  // ── Location tracking ─────────────────────────────────────────────────────
  const startTracking = () => {
    if (stopTrackingRef.current) return  // already tracking
    const stop = startLocationTracking(
      async ({ lat, lon }) => {
        try {
          await trackLocationAPI.track(lat, lon)
        } catch (err) {
          console.warn('Track-location error:', err.message)
        }
      },
      (errMsg) => console.warn('Geolocation error:', errMsg)
    )
    stopTrackingRef.current = stop
  }

  const stopTracking = () => {
    if (stopTrackingRef.current) {
      stopTrackingRef.current()
      stopTrackingRef.current = null
    }
  }

  // Restore session from localStorage on mount
  useEffect(() => {
    // Restore theme
    const savedTheme = localStorage.getItem('theme') || 'light'
    if (savedTheme === 'dark') {
      document.body.classList.add('dark-mode')
    } else {
      document.body.classList.remove('dark-mode')
    }

    const token = localStorage.getItem('token')
    const savedUser = localStorage.getItem('user')
    if (token && savedUser) {
      try {
        setUser(JSON.parse(savedUser))
        setIsLoggedIn(true)
        startTracking()           // resume tracking on page refresh
      } catch {
        localStorage.removeItem('token')
        localStorage.removeItem('user')
      }
    }
    setLoading(false)
    return () => stopTracking()   // cleanup on unmount
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const handleLogin = (token, userData) => {
    localStorage.setItem('token', token)
    localStorage.setItem('user', JSON.stringify(userData))
    setUser(userData)
    setIsLoggedIn(true)
    startTracking()     // start GPS tracking after login
  }

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setUser(null)
    setIsLoggedIn(false)
    stopTracking()      // stop GPS tracking after logout
  }

  if (loading) {
    return <Loading fullScreen message="Loading Application..." />
  }

  return (
    <BrowserRouter>
      <Routes>
        {/* Public routes */}
        <Route
          path="/login"
          element={isLoggedIn ? <Navigate to="/home" replace /> : <Login onLogin={handleLogin} />}
        />
        <Route
          path="/register"
          element={isLoggedIn ? <Navigate to="/home" replace /> : <Register />}
        />

        {/* Protected routes */}
        <Route
          path="/home"
          element={isLoggedIn ? <Home user={user} onLogout={handleLogout} /> : <Navigate to="/login" replace />}
        />
        <Route
          path="/map"
          element={isLoggedIn ? <Map /> : <Navigate to="/login" replace />}
        />
        <Route
          path="/results"
          element={isLoggedIn ? <Results /> : <Navigate to="/login" replace />}
        />
        <Route
          path="/logs"
          element={isLoggedIn ? <Logs /> : <Navigate to="/login" replace />}
        />

        {/* Default redirect */}
        <Route
          path="/"
          element={<Navigate to={isLoggedIn ? "/home" : "/login"} replace />}
        />
        <Route
          path="*"
          element={<Navigate to={isLoggedIn ? "/home" : "/login"} replace />}
        />
      </Routes>
    </BrowserRouter>
  )
}

export default App
