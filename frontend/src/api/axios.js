import axios from 'axios'
import { getToken } from './token'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/',
})

api.interceptors.request.use(
  (config) => {
    try {
      const token = getToken()
      if (token) {
        config.headers = config.headers || {}
        config.headers.Authorization = `Bearer ${token}`
      }
    } catch (e) {
      console.error('Failed to set auth token in request', e);
    }
    return config
  },
  (error) => Promise.reject(error)
)

export default api
