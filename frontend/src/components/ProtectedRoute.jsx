import React from 'react'
import { Outlet, Navigate } from 'react-router-dom'
import { getToken, getUserFromToken, removeToken } from '../api/token'

// Renders child routes if authenticated, otherwise redirects to /login
export default function ProtectedRoute() {
  const token = getToken()
  if (!token) {
    return <Navigate to="/login" replace />
  }

  // Optional: check expiry (exp) field in token payload
  const payload = getUserFromToken()
  if (payload && typeof payload.exp === 'number') {
    const now = Math.floor(Date.now() / 1000)
    if (payload.exp < now) {
      // token expired, remove and redirect to login
      try {
        removeToken()
      } catch (e) {
        // ignore
      }
      return <Navigate to="/login" replace />
    }
  }

  return <Outlet />
}
