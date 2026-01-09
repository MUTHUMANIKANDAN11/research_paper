import React, { createContext, useContext, useEffect, useState } from 'react'
import api from '../api/axios'
import { getToken, setToken, removeToken, getUserFromToken } from '../api/token'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    try {
      const t = getToken()
      if (t) {
        const payload = getUserFromToken()
        setUser(payload)
      }
    } finally {
      setLoading(false)
    }
  }, [])

  async function login(email, password) {
    const res = await api.post('/auth/login', { email, password })
    const token = res?.data?.token || res?.data?.accessToken || res?.data
    if (!token) throw new Error('No token returned from server')
    setToken(token)
    const payload = getUserFromToken()
    setUser(payload)
    return token
  }

  function logout() {
    removeToken()
    setUser(null)
  }

  const value = {
    user,
    setUser,
    login,
    logout,
    loading,
    isAuthenticated: !!user,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  return useContext(AuthContext)
}

export default AuthContext
