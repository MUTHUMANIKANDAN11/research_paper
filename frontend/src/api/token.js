// Token utility helpers (localStorage key: 'token')
export function getToken() {
  try {
    return localStorage.getItem('token')
  } catch (e) {
    return null
  }
}

export function setToken(token) {
  try {
    if (token === null || token === undefined) return
    localStorage.setItem('token', token)
  } catch (e) {
    // ignore
  }
}

export function removeToken() {
  try {
    localStorage.removeItem('token')
  } catch (e) {
    // ignore
  }
}

// Optional: decode JWT and return payload (or null on failure)
export function getUserFromToken() {
  try {
    const token = getToken()
    if (!token) return null
    const parts = token.split('.')
    if (parts.length < 2) return null
    const payload = parts[1]
    // base64url -> base64
    const base64 = payload.replace(/-/g, '+').replace(/_/g, '/')
    const padded = base64.padEnd(base64.length + (4 - (base64.length % 4)) % 4, '=')
    const json = atob(padded)
    return JSON.parse(json)
  } catch (e) {
    return null
  }
}

export default {
  getToken,
  setToken,
  removeToken,
  getUserFromToken,
}
