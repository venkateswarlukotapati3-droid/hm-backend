import React from 'react'
import { Link } from 'react-router-dom'

/**
 * NotFound Component (NxtWave 404 Route Handler)
 * -----------------------------------------------
 * 1. Rendered when user navigates to an invalid path.
 * 2. Provides a link back to the home dashboard.
 */
const NotFound = () => (
  <div className="auth-wrapper">
    <div className="auth-card" style={{ textAlign: 'center' }}>
      <h1>404 - Page Not Found</h1>
      <p style={{ margin: '15px 0', color: '#64748b' }}>
        We are sorry, the page you requested could not be found.
      </p>
      <Link to="/" className="btn btn-block" style={{ textDecoration: 'none', display: 'inline-block' }}>
        Go to Home Dashboard
      </Link>
    </div>
  </div>
)

export default NotFound
