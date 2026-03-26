/**
 * Logs.jsx — Location Logs Dashboard
 *
 * Features:
 *  - Fetches /api/logs every 30 seconds
 *  - Color-coded risk levels (High → red, Medium → orange, Low → green)
 *  - Summary stats (total, high, medium, low counts)
 *  - Filter by risk level
 *  - "View on Map" button — navigates to /map with ?lat=&lon= query params
 */

import React, { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { logsAPI } from '../services/api'
import './Logs.css'

const RISK_COLOR = {
  High:   { bg: '#fee2e2', border: '#ef4444', text: '#b91c1c', badge: '#ef4444' },
  Medium: { bg: '#fff7ed', border: '#f97316', text: '#c2410c', badge: '#f97316' },
  Low:    { bg: '#f0fdf4', border: '#22c55e', text: '#15803d', badge: '#22c55e' },
}

function RiskBadge({ level }) {
  const colors = RISK_COLOR[level] || RISK_COLOR.Low
  return (
    <span
      style={{
        background: colors.badge,
        color: '#fff',
        padding: '2px 10px',
        borderRadius: '12px',
        fontSize: '0.78rem',
        fontWeight: 700,
        letterSpacing: '0.5px',
      }}
    >
      {level}
    </span>
  )
}

export default function Logs() {
  const navigate = useNavigate()

  const [logs,         setLogs]         = useState([])
  const [filter,       setFilter]       = useState('All')
  const [loading,      setLoading]      = useState(true)
  const [lastRefresh,  setLastRefresh]  = useState(null)
  const [error,        setError]        = useState(null)

  // ── Fetch ──────────────────────────────────────────────────────────────────
  const fetchLogs = useCallback(async () => {
    try {
      const res = await logsAPI.getAll()
      setLogs(res.data.logs || [])
      setLastRefresh(new Date())
      setError(null)
    } catch (err) {
      console.error('Logs fetch error:', err)
      setError('Failed to fetch logs. Is the backend running?')
    } finally {
      setLoading(false)
    }
  }, [])

  // Initial + auto-refresh every 30 s
  useEffect(() => {
    fetchLogs()
    const interval = setInterval(fetchLogs, 30_000)
    return () => clearInterval(interval)
  }, [fetchLogs])

  // ── Filtered list ──────────────────────────────────────────────────────────
  const displayed = filter === 'All' ? logs : logs.filter(l => l.risk_level === filter)

  // ── Summary stats ──────────────────────────────────────────────────────────
  const stats = {
    total:  logs.length,
    High:   logs.filter(l => l.risk_level === 'High').length,
    Medium: logs.filter(l => l.risk_level === 'Medium').length,
    Low:    logs.filter(l => l.risk_level === 'Low').length,
  }

  // ── View on Map ────────────────────────────────────────────────────────────
  const viewOnMap = (lat, lon) => {
    navigate(`/map?lat=${lat}&lon=${lon}`)
  }

  const formatTime = (ts) => {
    if (!ts) return '—'
    const d = new Date(ts.endsWith('Z') ? ts : ts + 'Z') // treat as UTC
    return d.toLocaleString()
  }

  return (
    <div className="logs-page">
      {/* ── Header ── */}
      <header className="logs-header">
        <button className="back-btn" onClick={() => navigate('/home')}>← Back</button>
        <h1>📋 Location Logs</h1>
        <span className="tracking-badge">🟢 Tracking Active</span>
      </header>

      {/* ── Stats ── */}
      <section className="logs-stats">
        <div className="stat-card stat-total">
          <span className="stat-num">{stats.total}</span>
          <span className="stat-label">Total Logs</span>
        </div>
        <div className="stat-card stat-high">
          <span className="stat-num">{stats.High}</span>
          <span className="stat-label">High Risk</span>
        </div>
        <div className="stat-card stat-medium">
          <span className="stat-num">{stats.Medium}</span>
          <span className="stat-label">Medium Risk</span>
        </div>
        <div className="stat-card stat-low">
          <span className="stat-num">{stats.Low}</span>
          <span className="stat-label">Low Risk</span>
        </div>
      </section>

      {/* ── Controls ── */}
      <section className="logs-controls">
        <div className="filter-group">
          {['All', 'High', 'Medium', 'Low'].map(f => (
            <button
              key={f}
              className={`filter-btn ${filter === f ? 'active' : ''} filter-${f.toLowerCase()}`}
              onClick={() => setFilter(f)}
            >
              {f}
            </button>
          ))}
        </div>
        <div className="refresh-info">
          <button className="refresh-btn" onClick={fetchLogs}>⟳ Refresh</button>
          {lastRefresh && (
            <span className="refresh-time">
              Last: {lastRefresh.toLocaleTimeString()}
            </span>
          )}
        </div>
      </section>

      {/* ── Error ── */}
      {error && <div className="logs-error">{error}</div>}

      {/* ── Table ── */}
      <section className="logs-table-wrapper">
        {loading ? (
          <div className="logs-loading">Loading logs…</div>
        ) : displayed.length === 0 ? (
          <div className="logs-empty">
            No logs found for the selected filter. Logs auto-clear after 1 hour.
          </div>
        ) : (
          <table className="logs-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Latitude</th>
                <th>Longitude</th>
                <th>Risk Level</th>
                <th>Prediction</th>
                <th>Timestamp</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {displayed.map((log, idx) => {
                const colors = RISK_COLOR[log.risk_level] || RISK_COLOR.Low
                return (
                  <tr
                    key={log.id}
                    style={{ background: colors.bg, borderLeft: `4px solid ${colors.border}` }}
                  >
                    <td style={{ color: colors.text }}>{idx + 1}</td>
                    <td>{Number(log.latitude).toFixed(5)}</td>
                    <td>{Number(log.longitude).toFixed(5)}</td>
                    <td><RiskBadge level={log.risk_level} /></td>
                    <td style={{ color: colors.text, fontWeight: 600 }}>{log.prediction}</td>
                    <td style={{ fontSize: '0.82rem', color: '#555' }}>{formatTime(log.timestamp)}</td>
                    <td>
                      <button
                        className="view-map-btn"
                        onClick={() => viewOnMap(log.latitude, log.longitude)}
                      >
                        🗺 Map
                      </button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        )}
      </section>
    </div>
  )
}
