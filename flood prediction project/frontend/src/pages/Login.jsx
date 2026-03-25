import React from 'react'
import LoginForm from '../components/LoginForm'
import './Login.css'

function Login({ onLogin }) {
  return (
    <div className="login-page">
      <div className="login-container">
        <div className="login-left">
          <div className="welcome-section">
            <h1>Welcome Back</h1>
            <p>Monitor flood and landslide risks in real-time. Sign in to access predictions, location tracking, and personalized alerts powered by live weather data.</p>
            
            <div className="social-icons">
              <a href="#" className="social-icon facebook" title="Facebook">f</a>
              <a href="#" className="social-icon twitter" title="Twitter">𝕏</a>
              <a href="#" className="social-icon instagram" title="Instagram">📷</a>
              <a href="#" className="social-icon youtube" title="YouTube">▶</a>
            </div>
          </div>
        </div>

        <div className="login-right">
          <LoginForm onLogin={onLogin} />
        </div>
      </div>
    </div>
  )
}

export default Login
