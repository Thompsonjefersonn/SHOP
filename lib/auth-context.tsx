"use client"

import type React from "react"
import { createContext, useContext, useState, useEffect } from "react"

export interface User {
  id: string
  email: string
  name: string
  role: "customer" | "admin"
}

interface AuthContextType {
  user: User | null
  isLoading: boolean
  login: (email: string, password: string) => Promise<void>
  register: (email: string, password: string, name: string) => Promise<void>
  logout: () => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  // Initialize auth from localStorage
  useEffect(() => {
    const storedUser = localStorage.getItem("user")
    if (storedUser) {
      setUser(JSON.parse(storedUser))
    }
    setIsLoading(false)
  }, [])

  const login = async (email: string, password: string) => {
    // Mock authentication - in production, this would call your AWS backend
    const mockUsers: Record<string, { password: string; name: string; role: "customer" | "admin" }> = {
      "admin@example.com": { password: "admin123", name: "Admin User", role: "admin" },
      "user@example.com": { password: "user123", name: "John Doe", role: "customer" },
    }

    const mockUser = mockUsers[email]
    if (!mockUser || mockUser.password !== password) {
      throw new Error("Invalid credentials")
    }

    const newUser: User = {
      id: Math.random().toString(36).substr(2, 9),
      email,
      name: mockUser.name,
      role: mockUser.role,
    }

    localStorage.setItem("user", JSON.stringify(newUser))
    setUser(newUser)
  }

  const register = async (email: string, password: string, name: string) => {
    // Mock registration
    const newUser: User = {
      id: Math.random().toString(36).substr(2, 9),
      email,
      name,
      role: "customer",
    }

    localStorage.setItem("user", JSON.stringify(newUser))
    setUser(newUser)
  }

  const logout = () => {
    localStorage.removeItem("user")
    setUser(null)
  }

  return <AuthContext.Provider value={{ user, isLoading, login, register, logout }}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider")
  }
  return context
}
