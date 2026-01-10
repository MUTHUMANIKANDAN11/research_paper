import axios from 'axios'
import { getToken } from './token'

const envBase = import.meta.env.VITE_API_BASE_URL
const baseURL = envBase || '/'

if (!envBase && import.meta.env.MODE !== 'production') {
  console.warn('VITE_API_BASE_URL is not set. Falling back to "/" as baseURL. Set VITE_API_BASE_URL in frontend/.env or your environment.')
}

const api = axios.create({ baseURL })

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
