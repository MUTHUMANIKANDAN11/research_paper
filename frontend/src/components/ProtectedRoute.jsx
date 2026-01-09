import React from 'react'
import { Outlet, Navigate } from 'react-router-dom'
import { getToken } from '../api/token'

// Renders child routes if authenticated, otherwise redirects to /login
export default function ProtectedRoute() {
  const token = getToken()
  if (!token) {
    return <Navigate to="/login" replace />
  }
  return <Outlet />
}
