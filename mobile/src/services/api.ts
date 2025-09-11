import axios, { AxiosInstance, AxiosResponse } from 'axios'
import * as SecureStore from 'expo-secure-store'
import Constants from 'expo-constants'

// Get API URL from environment or default to localhost
const API_BASE_URL = Constants.expoConfig?.extra?.apiUrl || 'http://localhost:8000/api/v1'

// Debug: Log the API URL being used
console.log('API_BASE_URL:', API_BASE_URL)
console.log('Constants.expoConfig?.extra?.apiUrl:', Constants.expoConfig?.extra?.apiUrl)

// Create axios instance
const api: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 300000, // Increased timeout to 30 seconds
  headers: {
    'Content-Type': 'application/json',
  },
})

// Request interceptor to add auth token
api.interceptors.request.use(
  async (config) => {
    const token = await SecureStore.getItemAsync('auth_token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Response interceptor for error handling
api.interceptors.response.use(
  (response: AxiosResponse) => {
    return response
  },
  async (error) => {
    if (error.response?.status === 401) {
      // Unauthorized - clear token
      await SecureStore.deleteItemAsync('auth_token')
    }
    
    return Promise.reject(error)
  }
)

export default api

// Helper functions for common API patterns
export const apiGet = <T>(url: string): Promise<T> => {
  return api.get(url).then(response => response.data)
}

export const apiPost = <T, D = any>(url: string, data?: D): Promise<T> => {
  return api.post(url, data).then(response => response.data)
}

export const apiPut = <T, D = any>(url: string, data?: D): Promise<T> => {
  return api.put(url, data).then(response => response.data)
}

export const apiDelete = <T>(url: string): Promise<T> => {
  return api.delete(url).then(response => response.data)
}

export const apiPatch = <T, D = any>(url: string, data?: D): Promise<T> => {
  return api.patch(url, data).then(response => response.data)
}