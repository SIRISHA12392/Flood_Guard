import React, { useState, useEffect } from 'react'
import axios from 'axios'
import Loading from '../components/Loading'
import { Toast } from '../utils/toast'
import { useNavigate } from 'react-router-dom'
import './Home.css'

function Home({ user, onLogout }) {
  const navigate = useNavigate()
  const API_BASE_URL = window.__API_BASE_URL__ || 'http://localhost:5000'

  const [locationInput, setLocationInput] = useState('')
  const [latitude, setLatitude] = useState(null)
  const [longitude, setLongitude] = useState(null)
  const [locationName, setLocationName] = useState('')
  const [predictionData, setPredictionData] = useState(null)
  const [loading, setLoading] = useState(false)
  const [searching, setSearching] = useState(false)
  const [applicationReady, setApplicationReady] = useState(true)

  useEffect(() => {
    // Load Leaflet CSS
    if (!document.querySelector('link[href*="leaflet.css"]')) {
      const leafletCSS = document.createElement('link')
      leafletCSS.rel = 'stylesheet'
      leafletCSS.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css'
      document.head.appendChild(leafletCSS)
    }

    // Load Leaflet JS
    if (!window.L) {
      const leafletScript = document.createElement('script')
      leafletScript.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js'
      leafletScript.async = true
      
      leafletScript.onload = () => {
        loadAppScript()
      }
      
      document.head.appendChild(leafletScript)
    } else {
      loadAppScript()
    }
  }, [])

  const loadAppScript = () => {
    // Load the original app script
    if (!window.initializeApp) {
      const appScript = document.createElement('script')
      appScript.src = '/static/script.js'
      appScript.async = true
      
      appScript.onload = () => {
        // Initialize after a short delay to ensure DOM is ready
        setTimeout(() => {
          if (window.initializeApp) {
            try {
              window.initializeApp()
            } catch (e) {
              console.error('Error initializing app:', e)
            }
          }
        }, 200)
      }
      
      appScript.onerror = () => {
        console.error('Failed to load script.js from /static/script.js')
      }
      
      document.body.appendChild(appScript)
    } else {
      // Script already loaded, just initialize
      setTimeout(() => {
        if (window.initializeApp) {
          try {
            window.initializeApp()
          } catch (e) {
            console.error('Error initializing app:', e)
          }
        }
      }, 200)
    }
  }

  const getUserLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords
          window.searchPlace?.(latitude, longitude)
        },
        (error) => {
          alert('Error getting location: ' + error.message)
        }
      )
    }
  }

  const searchPlace = () => {
    const placeName = document.getElementById('placeName')?.value
    if (placeName) {
      window.searchPlace?.(null, null, placeName)
    }
  }

  return (
    <div className="home-container">
      <header className="home-header">
        <div className="header-left">
          <h1>🌊 Flood & Landslide Risk Prediction System</h1>
          <p>Get real-time risk alerts based on your location or any place you choose</p>
        </div>
        <div className="header-right">
          {user && (
            <div className="user-info">
              <span className="user-greeting">👤 {user.username}</span>
              <button className="btn-logout" onClick={onLogout}>Logout</button>
            </div>
          )}
        </div>
      </header>

      {applicationReady ? (
        <div className="app-wrapper">
          {/* Original Flood Prediction App Will Load Here */}
          <div className="controls">
            <div className="input-section">
              <input 
                type="text" 
                id="placeName" 
                placeholder="Enter place name (e.g., Madhanur, Munnar, Delhi)"
              />
              <button onClick={searchPlace} className="btn-primary">Check Place</button>
            </div>

            <div className="button-section">
              <button onClick={getUserLocation} className="btn-info">📍 Track My Location</button>
              <p className="hint">💡 Tip: Right-click on the map to select any location</p>
            </div>
          </div>

          <div id="map"></div>

          <div id="resultPanel" className="result-panel hidden">
            <div className="result-content">
              <h2>Prediction Results</h2>
              <div className="result-grid">
                <div className="result-item">
                  <span className="label">Location:</span>
                  <span id="resultLocation" className="value">-</span>
                </div>
                <div className="result-item">
                  <span className="label">Flood Risk:</span>
                  <span id="resultFloodRisk" className="value">-</span>
                </div>
                <div className="result-item">
                  <span className="label">Rainfall:</span>
                  <span id="resultRainfall" className="value">-</span>
                </div>
                <div className="result-item">
                  <span className="label">Rainfall Status:</span>
                  <span id="resultRainfallStatus" className="value">-</span>
                </div>
                <div className="result-item">
                  <span className="label">Landslide Risk:</span>
                  <span id="resultLandslide" className="value">-</span>
                </div>
                <div className="result-item">
                  <span className="label">Temperature:</span>
                  <span id="resultTemp" className="value">-</span>
                </div>
                <div className="result-item">
                  <span className="label">Humidity:</span>
                  <span id="resultHumidity" className="value">-</span>
                </div>
              </div>
              <div id="recommendation" className="recommendation">
                <strong>Recommendation:</strong> <span id="recommendationText">-</span>
              </div>
            </div>
          </div>

          <footer>
            <p>Data powered by OpenWeatherMap & OpenStreetMap | ⚠️ Stay Safe!</p>
          </footer>
        </div>
      ) : (
        <div className="loading">Loading application...</div>
      )}
    </div>
  )
}

export default Home
