"use client"

import React, { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { AlertCircle } from "lucide-react"
// ✅ UPDATED: Import fungsi v6 dari path '/auth'
import { signIn, signOut, getCurrentUser, confirmSignIn } from "aws-amplify/auth"

export default function LoginPage() {
  const router = useRouter()

  // State Form
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [newPassword, setNewPassword] = useState("")
  const [needNewPassword, setNeedNewPassword] = useState(false)

  // Di v6, kita tidak perlu menyimpan object user untuk challenge secara manual
  // Amplify menanganinya secara internal.
  
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  // --- LOGIC 1: LOGIN UTAMA (UPDATED v6) ---
  async function doClientLogin(username: string, pwd: string) {
    setError(null)
    setIsLoading(true)

    try {
      // 0) Bersihkan session lama jika ada (Best practice sebelum login baru)
      try {
        await signOut() 
      } catch (e) {
        // Abaikan error jika memang tidak ada user yang login
      }

   
      const { isSignedIn, nextStep } = await signIn({ 
        username, 
        password: pwd 
      })

      console.log("SignIn Result:", { isSignedIn, nextStep })

   
      if (nextStep.signInStep === "CONFIRM_SIGN_IN_WITH_NEW_PASSWORD_REQUIRED") {
        setNeedNewPassword(true)
        setIsLoading(false)
        return
      }

      // 3) Jika sukses login langsung
      if (isSignedIn) {
        console.log("Login Sukses via Amplify!")
        router.push("/")
      }

    } catch (err: any) {
      console.error("Login error:", err)
      // Tampilkan pesan error
      setError(err.message || String(err) || "Failed to login")
      setIsLoading(false)
    }
  }


  async function completeNewPassword(newPwd: string) {
    setError(null)
    setIsLoading(true)

    try {
      const { isSignedIn, nextStep } = await confirmSignIn({ 
        challengeResponse: newPwd 
      })

      console.log("ConfirmSignIn Result:", { isSignedIn, nextStep })

      if (isSignedIn) {
        router.push("/")
      } else {
        // Jika masih ada step lain (jarang terjadi untuk case ini, tapi jaga-jaga)
        setError(`Login incomplete. Next step: ${nextStep.signInStep}`)
        setIsLoading(false)
      }

    } catch (err: any) {
      console.error("New password error:", err)
      setError(err.message || String(err) || "Failed to set new password")
      setIsLoading(false)
    }
  }

  // --- HANDLERS UI ---
  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!email || !password) {
      setError("Email and password are required")
      return
    }
    doClientLogin(email, password)
  }

  function handleNewPasswordSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!newPassword) {
      setError("New password required")
      return
    }
    completeNewPassword(newPassword)
  }

  return (
    <div className="min-h-screen bg-neutral-50 flex items-center justify-center px-4 bg-gradient-to-b from-blue-100 to-gray-50">
      <div className="w-full max-w-md bg-white rounded-lg border border-border p-8 space-y-6">
        <div className="text-center">
          <h1 className="text-3xl font-bold mb-2">Welcome Back</h1>
          <p className="text-neutral-600">Sign in to your ShopHub account</p>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-3 flex gap-3 items-start">
            <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-red-600">{error}</p>
          </div>
        )}

        {!needNewPassword ? (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-primary outline-none"
                placeholder="you@example.com"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-primary outline-none"
                placeholder="••••••••"
                required
              />
            </div>
            <Button type="submit" size="lg" className="w-full" disabled={isLoading}>
              {isLoading ? "Signing in..." : "Sign In"}
            </Button>
          </form>
        ) : (
          <form onSubmit={handleNewPasswordSubmit} className="space-y-4">
            <p className="text-sm text-neutral-600">You must set a new password before continuing.</p>
            <div>
              <label className="block text-sm font-medium mb-2">New Password</label>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-primary outline-none"
                placeholder="New password"
                required
              />
            </div>
            <Button type="submit" size="lg" className="w-full" disabled={isLoading}>
              {isLoading ? "Updating Password..." : "Set New Password"}
            </Button>
          </form>
        )}

        {!needNewPassword && (
          <div className="space-y-2 pt-4 border-t">
            <p className="text-xs text-center text-gray-500 uppercase">Demo Credentials</p>
            <Button
              type="button"
              variant="outline"
              className="w-full"
              onClick={() => doClientLogin("user@test.com", "userpassword")}
              disabled={isLoading}
            >
              Login as User
            </Button>
            <Button
              type="button"
              variant="outline"
              className="w-full"
              onClick={() => doClientLogin("admin@test.com", "adminpassword")}
              disabled={isLoading}
            >
              Login as Admin
            </Button>
          </div>
        )}

        <p className="text-center text-sm text-neutral-600">
          Don't have an account?{" "}
          <Link href="/register" className="text-primary hover:underline font-medium">
            Sign up
          </Link>
        </p>
      </div>
    </div>
  )
}