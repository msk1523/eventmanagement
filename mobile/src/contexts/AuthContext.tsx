import React, { createContext, useContext, useEffect, useState } from 'react'
import * as SecureStore from 'expo-secure-store'
import { User, UserLogin, AuthToken } from '../types'
import { apiPost, apiGet } from '../services/api'

interface AuthContextType {
  user: User | null
  isLoading: boolean
  isAuthenticated: boolean
  login: (credentials: UserLogin) => Promise<void>
  logout: () => Promise<void>
  refreshUser: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  const isAuthenticated = !!user

  useEffect(() => {
    const initializeAuth = async () => {
      try {
        const token = await SecureStore.getItemAsync('auth_token')
        if (token) {
          const userData = await apiGet<User>('/users/me')
          setUser(userData)
        }
      } catch (error) {
        // Token is invalid, remove it
        await SecureStore.deleteItemAsync('auth_token')
      } finally {
        setIsLoading(false)
      }
    }

    initializeAuth()
  }, [])

  const login = async (credentials: UserLogin) => {
    try {
      setIsLoading(true)
      const response = await apiPost<AuthToken>('/auth/login', credentials)
      
      // Store token securely
      await SecureStore.setItemAsync('auth_token', response.access_token)
      
      setUser(response.user)
    } catch (error) {
      throw error
    } finally {
      setIsLoading(false)
    }
  }

  const logout = async () => {
    await SecureStore.deleteItemAsync('auth_token')
    setUser(null)
  }

  const refreshUser = async () => {
    try {
      const userData = await apiGet<User>('/users/me')
      setUser(userData)
    } catch (error) {
      // If refresh fails, logout user
      await logout()
    }
  }

  const value: AuthContextType = {
    user,
    isLoading,
    isAuthenticated,
    login,
    logout,
    refreshUser,
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}