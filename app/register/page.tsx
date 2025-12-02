"use client"

import type React from "react"
import { useState } from "react"
import { useAuth } from "@/lib/auth-context"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { AlertCircle } from "lucide-react"

export default function RegisterPage() {
  const [username, setUsername] = useState("")
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [phone, setPhone] = useState("") // <--- State baru untuk No HP
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  
  const [otpCode, setOtpCode] = useState("")
  const [step, setStep] = useState<"REGISTER" | "CONFIRM">("REGISTER")
  const [error, setError] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  
  const { register, confirmRegister } = useAuth()
  const router = useRouter()

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    if (password !== confirmPassword) {
      setError("Passwords do not match")
      return
    }

    // Validasi Password length sesuai Cognito policy
    if (password.length < 8) {
      setError("Password must be at least 8 characters")
      return
    }

    // FORMAT NOMOR HP (PENTING UNTUK COGNITO)
    // Ubah 08xx menjadi +628xx
    let formattedPhone = phone.trim()
    if (formattedPhone.startsWith("0")) {
      formattedPhone = "+62" + formattedPhone.substring(1)
    } else if (formattedPhone.startsWith("8")) {
      formattedPhone = "+62" + formattedPhone
    }
    // Jika user sudah nulis +62, biarkan saja.

    setIsLoading(true)

    try {
      // Kirim 5 parameter sekarang termasuk formattedPhone
      const { nextStep } = await register(username, email, password, name, formattedPhone)
      
      if (nextStep.signUpStep === 'CONFIRM_SIGN_UP') {
        setStep("CONFIRM")
      } else {
        router.push("/products")
      }
    } catch (err) {
      console.error(err)
      setError(err instanceof Error ? err.message : "Registration failed")
    } finally {
      setIsLoading(false)
    }
  }

  const handleConfirm = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setIsLoading(true)
    try {
      await confirmRegister(username, otpCode)
      router.push("/login") 
    } catch (err) {
      setError(err instanceof Error ? err.message : "Verification failed")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="p-5 min-h-screen bg-neutral-50 flex items-center justify-center px-4 bg-gradient-to-b from-blue-100 to-gray-50">
      <div className="w-full max-w-md bg-white rounded-lg border border-border p-8 space-y-6">
        
        <div className="text-center">
          <h1 className="text-3xl font-bold mb-2">
            {step === "REGISTER" ? "Create Account" : "Verify Email"}
          </h1>
          <p className="text-neutral-600">Join ShopHub today</p>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-3 flex gap-3 items-start">
            <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-red-600">{error}</p>
          </div>
        )}

        {/* STEP 1: REGISTER FORM */}
        {step === "REGISTER" && (
          <form onSubmit={handleRegister} className="space-y-4">
            
            {/* Username */}
            <div>
              <label className="block text-sm font-medium mb-2">Username</label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                placeholder="user123"
                required
              />
            </div>

            {/* Full Name */}
            <div>
              <label className="block text-sm font-medium mb-2">Full Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                placeholder="John Doe"
                required
              />
            </div>

            {/* Email */}
            <div>
              <label className="block text-sm font-medium mb-2">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                placeholder="you@example.com"
                required
              />
            </div>

            {/* PHONE NUMBER (BARU) */}
            <div>
              <label className="block text-sm font-medium mb-2">Phone Number</label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                placeholder="08123456789" // Placeholder lokal biar user paham
                required
              />
              <p className="text-xs text-neutral-500 mt-1">We will format this to +62 automatically.</p>
            </div>

            {/* Password */}
            <div>
              <label className="block text-sm font-medium mb-2">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                placeholder="••••••••"
                required
              />
            </div>

            {/* Confirm Password */}
            <div>
              <label className="block text-sm font-medium mb-2">Confirm Password</label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                placeholder="••••••••"
                required
              />
            </div>

            <Button type="submit" size="lg" className="w-full" disabled={isLoading}>
              {isLoading ? "Creating..." : "Create Account"}
            </Button>
          </form>
        )}

        {/* STEP 2: OTP FORM */}
        {step === "CONFIRM" && (
          <form onSubmit={handleConfirm} className="space-y-4">
             <div>
              <label className="block text-sm font-medium mb-2">Verification Code</label>
              <input
                type="text"
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value)}
                className="w-full px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary text-center tracking-widest text-lg"
                placeholder="123456"
                required
              />
            </div>
            <Button type="submit" size="lg" className="w-full" disabled={isLoading}>
              {isLoading ? "Verifying..." : "Confirm Account"}
            </Button>
            <button 
              type="button" 
              onClick={() => setStep("REGISTER")}
              className="w-full text-sm text-neutral-500 mt-2"
            >
              Back to registration
            </button>
          </form>
        )}

        {step === "REGISTER" && (
          <p className="text-center text-sm text-neutral-600">
            Already have an account?{" "}
            <Link href="/login" className="text-primary hover:underline font-medium">
              Sign in
            </Link>
          </p>
        )}
      </div>
    </div>
  )
}