import React from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function NavBar() {
  const { user, logout, isAuthenticated } = useAuth()
  const navigate = useNavigate()

  function handleLogout() {
    logout()
    navigate('/login')
  }

  return (
    <nav style={{ padding: '12px 16px', borderBottom: '1px solid #eee', display: 'flex', gap: '12px', alignItems: 'center' }}>
      <Link to="/dashboard">Dashboard</Link>
      {isAuthenticated && <Link to="/upload">Upload</Link>}
      {isAuthenticated && <Link to="/paper">Papers</Link>}
      {isAuthenticated && user?.role === 'admin' && <Link to="/admin">Admin</Link>}

      <div style={{ marginLeft: 'auto' }}>
        {!isAuthenticated && (
          <>
            <Link to="/login" style={{ marginRight: 8 }}>Login</Link>
            <Link to="/register">Register</Link>
          </>
        )}
        {isAuthenticated && (
          <>
            <span style={{ marginRight: 12 }}>Hello, {user?.name || user?.email || 'User'}</span>
            <button onClick={handleLogout}>Logout</button>
          </>
        )}
      </div>
    </nav>
  )
}
