
export function getToken() {
  try {
    return localStorage.getItem('token')
  } catch (e) {
    console.error('Failed to get token from localStorage', e);
    return null
  }
}

export function setToken(token) {
  try {
    if (token === null || token === undefined) return
    localStorage.setItem('token', token)
  } catch (e) {
      console.error('Failed to set token in localStorage', e);
  }
}

export function removeToken() {
  try {
    localStorage.removeItem('token')
  } catch (e) {
    console.error('Failed to remove token from localStorage', e);
  }
}

export function getUserFromToken() {
  try {
    const token = getToken()
    if (!token) return null
    const parts = token.split('.')
    if (parts.length < 2) return null
    const payload = parts[1]
    const base64 = payload.replace(/-/g, '+').replace(/_/g, '/')
    const padded = base64.padEnd(base64.length + (4 - (base64.length % 4)) % 4, '=')
    const json = atob(padded)
    return JSON.parse(json)
  } catch (e) {
    console.error('Failed to parse token payload', e);
    return null
  }
}

export default {
  getToken,
  setToken,
  removeToken,
  getUserFromToken,
}
