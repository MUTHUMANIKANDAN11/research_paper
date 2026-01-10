import React from 'react'
import { Outlet, Navigate } from 'react-router-dom'
import { getToken, getUserFromToken, removeToken } from '../api/token'

export default function ProtectedRoute() {
  const token = getToken()
  if (!token) {
    return <Navigate to="/login" replace />
  }

  const payload = getUserFromToken()
  if (payload && typeof payload.exp === 'number') {
    const now = Math.floor(Date.now() / 1000)
    if (payload.exp < now) {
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
