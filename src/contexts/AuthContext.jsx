import React, { createContext, useContext, useState, useEffect } from 'react'

const AuthContext = createContext(null)

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

export const AuthProvider = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // Check if user is already logged in
    const authStatus = localStorage.getItem('farmAuth')
    if (authStatus === 'true') {
      setIsAuthenticated(true)
    }
    setIsLoading(false)
  }, [])

  const login = (password) => {
    // Simple password authentication
    // In production, this should be replaced with Firebase Auth
    const adminPassword = import.meta.env.VITE_ADMIN_PASSWORD || 'farm123'
    
    if (password === adminPassword) {
      setIsAuthenticated(true)
      localStorage.setItem('farmAuth', 'true')
      return { success: true }
    }
    return { success: false, error: '密碼錯誤，請重新輸入' }
  }

  const logout = () => {
    setIsAuthenticated(false)
    localStorage.removeItem('farmAuth')
  }

  const value = {
    isAuthenticated,
    isLoading,
    login,
    logout
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}