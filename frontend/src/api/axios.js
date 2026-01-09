import axios from 'axios'
import { getToken } from './token'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/',
})

// Attach JWT from token util to Authorization header for every request
api.interceptors.request.use(
  (config) => {
    try {
      const token = getToken()
      if (token) {
        config.headers = config.headers || {}
        config.headers.Authorization = `Bearer ${token}`
      }
    } catch (e) {
      // ignore errors in non-browser environments
    }
    return config
  },
  (error) => Promise.reject(error)
)

export default api
