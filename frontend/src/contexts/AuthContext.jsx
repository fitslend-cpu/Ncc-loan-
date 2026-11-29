import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import api from '../utils/api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [initialized, setInitialized] = useState(false)

  // Initialize auth state on mount
  useEffect(() => {
    const initAuth = async () => {
      const token = localStorage.getItem('access_token')
      const refreshToken = localStorage.getItem('refresh_token')
      
      if (token) {
        try {
          // Set token in axios defaults
          api.defaults.headers.common['Authorization'] = `Bearer ${token}`
          
          // Try to get user profile
          const response = await api.get('/auth/me')
          setUser(response.data.user)
        } catch (error) {
          // Token might be expired, try refresh
          if (refreshToken) {
            try {
              const response = await api.post('/auth/refresh', { refresh_token: refreshToken })
              const { access_token, refresh_token: newRefreshToken } = response.data
              
              localStorage.setItem('access_token', access_token)
              localStorage.setItem('refresh_token', newRefreshToken)
              api.defaults.headers.common['Authorization'] = `Bearer ${access_token}`
              
              const userResponse = await api.get('/auth/me')
              setUser(userResponse.data.user)
            } catch (refreshError) {
              // Refresh failed, clear auth
              clearAuth()
            }
          } else {
            clearAuth()
          }
        }
      }
      setLoading(false)
      setInitialized(true)
    }
    
    initAuth()
  }, [])

  const clearAuth = useCallback(() => {
    localStorage.removeItem('access_token')
    localStorage.removeItem('refresh_token')
    delete api.defaults.headers.common['Authorization']
    setUser(null)
  }, [])

  const login = useCallback(async (email, password) => {
    const response = await api.post('/auth/login', { identifier: email, password })
    const { access_token, refresh_token, user: userData } = response.data
    
    localStorage.setItem('access_token', access_token)
    localStorage.setItem('refresh_token', refresh_token)
    api.defaults.headers.common['Authorization'] = `Bearer ${access_token}`
    setUser(userData)
    
    return response.data
  }, [])

  const register = useCallback(async (userData) => {
    const response = await api.post('/auth/register', userData)
    const { access_token, refresh_token, user: newUser } = response.data
    
    localStorage.setItem('access_token', access_token)
    localStorage.setItem('refresh_token', refresh_token)
    api.defaults.headers.common['Authorization'] = `Bearer ${access_token}`
    setUser(newUser)
    
    return response.data
  }, [])

  const logout = useCallback(async () => {
    try {
      const refreshToken = localStorage.getItem('refresh_token')
      if (refreshToken) {
        await api.post('/auth/logout', { refresh_token: refreshToken })
      }
    } catch (error) {
      // Ignore logout errors
    } finally {
      clearAuth()
    }
  }, [clearAuth])

  const updateUser = useCallback((userData) => {
    setUser(prev => ({ ...prev, ...userData }))
  }, [])

  const value = {
    user,
    loading,
    initialized,
    login,
    register,
    logout,
    updateUser,
    isAuthenticated: !!user,
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}