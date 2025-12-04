"use client"

import React, { createContext, useContext, useEffect, useState } from "react"
import { useRouter } from "next/navigation"

import { 
  getCurrentUser, 
  signOut, 
  fetchAuthSession, 
  signUp, 
  confirmSignUp, 
  type SignUpOutput 
} from "aws-amplify/auth"
import { Hub } from "aws-amplify/utils"

export interface User {
  id: string
  username: string
  email?: string
  name?: string
  role: "customer" | "admin"
}

interface AuthContextType {
  user: User | null
  isLoading: boolean
  logout: () => Promise<void>
  
  // PERBAIKAN 1: Gunakan 'string' (kecil), bukan 'String'
  register: (username: string, email: string, pass: string, name: string, phoneNumber: string) => Promise<SignUpOutput>
  
  // PERBAIKAN 2: Ubah nama parameter jadi 'username' biar tidak bingung
  confirmRegister: (username: string, code: string) => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const router = useRouter()

  const checkUser = async () => {
    try {
      const currentUser = await getCurrentUser()
      const session = await fetchAuthSession()
      const idTokenPayload = session.tokens?.idToken?.payload
      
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
    checkUser()

    const listener = Hub.listen("auth", (data) => {
      const { payload } = data
      
      if (payload.event === "signedIn") {
        console.log("AuthHub: User Logged In detected!")
        checkUser() 
      }
      
      if (payload.event === "signedOut") {
        console.log("AuthHub: User Logged Out detected!")
        setUser(null)
        router.push("/") 
      }
    })

    return () => listener()
  }, [router])

  const logout = async () => {
    try {
      await signOut()
    } catch (error) {
      console.error("Error signing out:", error)
    }
  }

  // --- FUNGSI REGISTER ---
  // Perhatikan tipe data 'string' (kecil)
  const register = async (username: string, email: string, pass: string, name: string, phoneNumber: string) => {
    
    const current_timestamp = Math.floor(Date.now() / 1000)
    const result = await signUp({
      username: username, // Username unik (contoh: user123)
      password: pass,
      options: {
        userAttributes: {
          email: email, 
          name: name,
          phone_number: phoneNumber ,
          "updated_at" : current_timestamp.toString()
        },
      },
    })
    
    return result
  }

  // --- FUNGSI CONFIRM OTP ---
  const confirmRegister = async (username: string, code: string) => {
    // Di sini kita kirim 'username' (misal: user123), BUKAN email.
    // Karena Cognito melacak user pending berdasarkan username yg didaftarkan tadi.
    await confirmSignUp({
      username: username, 
      confirmationCode: code,
    })
  }

  return (
    <AuthContext.Provider value={{ 
      user, 
      isLoading, 
      logout,
      register,      
      confirmRegister 
    }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error("useAuth must be used within AuthProvider")
  return ctx
}