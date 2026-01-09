import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/',
})

// Attach JWT from localStorage to Authorization header for every request
api.interceptors.request.use(
  (config) => {
    try {
      const token = localStorage.getItem('token')
      if (token) {
        config.headers = config.headers || {}
        config.headers.Authorization = `Bearer ${token}`
      }
    } catch (e) {
      // ignore localStorage errors in non-browser environments
    }
    return config
  },
  (error) => Promise.reject(error)
)

export default api
