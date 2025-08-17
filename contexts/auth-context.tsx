"use client"

import type React from "react"
import { createContext, useContext, useState, useEffect } from "react"
import { apiService, type ApiError } from "@/lib/api"

interface User {
  id: string
  email: string
  name: string
}

interface AuthContextType {
  user: User | null
  login: (email: string, password: string) => Promise<boolean>
  register: (email: string, password: string, name: string) => Promise<boolean>
  logout: () => void
  isLoading: boolean
  error: string | null
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    // Check if user is already logged in (validate token)
    const checkAuth = async () => {
      try {
        const token = localStorage.getItem("authToken")
        if (token) {
          const validation = await apiService.validateToken()
          if (validation.valid && validation.user) {
            setUser(validation.user)
          } else {
            // Token is invalid, clear it
            localStorage.removeItem("authToken")
            localStorage.removeItem("userData")
          }
        }
      } catch (error) {
        console.error("Auth check failed:", error)
        // Clear invalid token
        localStorage.removeItem("authToken")
        localStorage.removeItem("userData")
      } finally {
        setIsLoading(false)
      }
    }

    checkAuth()
  }, [])

  const login = async (email: string, password: string): Promise<boolean> => {
    try {
      setIsLoading(true)
      setError(null)

      const response = await apiService.login({ email, password })

      if (!response.token || !response.user) {
        setError("Usuario o contraseña incorrectos")
        return false
      }

      // Store token and user data
      localStorage.setItem("authToken", response.token)
      localStorage.setItem("userData", JSON.stringify(response.user))
      setUser(response.user)
      return true
    } catch (error) {
      console.error("Login failed:", error)
      const apiError = error as ApiError
      setError(apiError.message || "Error al iniciar sesión")
      return false
    } finally {
      setIsLoading(false)
    }
  }

  const register = async (email: string, password: string, nombre: string): Promise<boolean> => {
    try {
      setIsLoading(true)
      setError(null)

      const response = await apiService.register({ email, password, nombre })

      // Store token and user data
      localStorage.setItem("authToken", response.token)
      localStorage.setItem("userData", JSON.stringify(response.user))
      setUser(response.user)
      return true
    } catch (error) {
      console.error("Registration failed:", error)
      const apiError = error as ApiError
      setError(apiError.message || "Error al registrar usuario")
      return false
    } finally {
      setIsLoading(false)
    }
  }

  const logout = () => {
    localStorage.removeItem("authToken")
    localStorage.removeItem("userData")
    setUser(null)
    setError(null)
  }

  return (
    <AuthContext.Provider value={{ user, login, register, logout, isLoading, error }}>{children}</AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}
