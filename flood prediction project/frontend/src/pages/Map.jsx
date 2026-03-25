import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Toast } from '../utils/toast'
import './Map.css'

function Map() {
  const navigate = useNavigate()
  const [map, setMap] = useState(null)
  const [marker, setMarker] = useState(null)
  const [coordinates, setCoordinates] = useState({ lat: 20.5937, lon: 78.9629 })

  useEffect(() => {
    loadLeaflet()
  }, [])

  const loadLeaflet = () => {
    if (!document.querySelector('link[href*="leaflet.css"]')) {
      const leafletCSS = document.createElement('link')
      leafletCSS.rel = 'stylesheet'
      leafletCSS.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css'
      document.head.appendChild(leafletCSS)
    }

    if (!window.L) {
      const leafletScript = document.createElement('script')
      leafletScript.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js'
      leafletScript.async = true
      leafletScript.onload = () => initializeMap()
      document.head.appendChild(leafletScript)
    } else {
      initializeMap()
    }
  }

  const initializeMap = () => {
    const mapElement = document.getElementById('interactive-map')
    if (!mapElement || window.mapInitialized) return

    window.mapInitialized = true

    const mapInstance = window.L.map('interactive-map').setView(
      [coordinates.lat, coordinates.lon],
      10
    )

    window.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(mapInstance)

    const newMarker = window.L.marker([coordinates.lat, coordinates.lon])
      .addTo(mapInstance)
      .bindPopup('Selected Location')
      .openPopup()

    setMap(mapInstance)
    setMarker(newMarker)

    mapInstance.on('click', (e) => {
      if (marker) mapInstance.removeLayer(marker)
      const newMarker = window.L.marker([e.latlng.lat, e.latlng.lng]).addTo(
        mapInstance
      )
      newMarker.bindPopup(`Lat: ${e.latlng.lat.toFixed(4)}, Lon: ${e.latlng.lng.toFixed(4)}`).openPopup()
      setMarker(newMarker)
      setCoordinates({ lat: e.latlng.lat, lon: e.latlng.lng })
    })
  }

  return (
    <div className="map-page">
      <header className="map-header">
        <button onClick={() => navigate('/home')} className="back-button">
          ← Back
        </button>
        <h1>📍 Interactive Map</h1>
        <div style={{ width: '100px' }}></div>
      </header>

      <main>
        <div
          id="interactive-map"
          style={{ width: '100%', height: 'calc(100vh - 100px)' }}
        ></div>

        <div className="coordinates-display">
          <p>
            <strong>Lat:</strong> {coordinates.lat.toFixed(4)}° |{' '}
            <strong>Lon:</strong> {coordinates.lon.toFixed(4)}°
          </p>
        </div>
      </main>
    </div>
  )
}

export default Map
