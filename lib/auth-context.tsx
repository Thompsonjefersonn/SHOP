"use client"

import React, { createContext, useContext, useEffect, useState } from "react"
import { useRouter } from "next/navigation"

// Import Amplify
import { getCurrentUser, signOut, fetchAuthSession } from "aws-amplify/auth"
import { Hub } from "aws-amplify/utils"

export interface User {
  id: string
  username: string
  email?: string
  role: "customer" | "admin"
}

interface AuthContextType {
  user: User | null
  isLoading: boolean
  logout: () => Promise<void>
  // loginLocal DIBUANG karena tidak diperlukan lagi
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const router = useRouter()

  // Fungsi untuk membaca user dari Amplify Session
  const checkUser = async () => {
    try {
      // 1. Cek apakah ada user login
      const currentUser = await getCurrentUser()
      
      // 2. Ambil session untuk membaca Group/Role (Admin vs Customer)
      const session = await fetchAuthSession()
      const idTokenPayload = session.tokens?.idToken?.payload
      
      // Ambil groups dari payload (array string)
      const groups = (idTokenPayload?.["cognito:groups"] as string[]) || []
      const role = groups.includes("admin") ? "admin" : "customer"
      const email = idTokenPayload?.email as string

      setUser({
        id: currentUser.userId,
        username: currentUser.username,
        email: email,
        role: role,
      })
    } catch (error) {
      console.log("User is not signed in")
      setUser(null)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    // A. Cek saat pertama kali load
    checkUser()

    // B. Pasang "Telinga" (Hub Listener)
    // Ini akan otomatis jalan saat kamu panggil signIn() di halaman login
    const listener = Hub.listen("auth", (data) => {
      const { payload } = data
      
      if (payload.event === "signedIn") {
        console.log("AuthHub: User Logged In detected!")
        checkUser() // Update state user
      }
      
      if (payload.event === "signedOut") {
        console.log("AuthHub: User Logged Out detected!")
        setUser(null)
        router.push("/") // Redirect ke home
      }
    })

    // Bersihkan listener saat unmount
    return () => listener()
  }, [router])

  const logout = async () => {
    try {
      await signOut()
      // Hub listener di atas akan menangkap event 'signedOut'
      // dan otomatis mengosongkan state user.
    } catch (error) {
      console.error("Error signing out:", error)
    }
  }

  return (
    <AuthContext.Provider value={{ user, isLoading, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error("useAuth must be used within AuthProvider")
  return ctx
}