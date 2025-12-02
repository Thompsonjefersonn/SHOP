"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { useCart } from "@/lib/cart-context"
import { useAuth } from "@/lib/auth-context"
import { useOrders } from "@/lib/order-context" // Update import
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { ChevronRight, Loader2 } from "lucide-react" // Tambah icon Loader

type CheckoutStep = "shipping" | "payment" | "review" | "confirmation"

export default function CheckoutPage() {
  const { items, getTotalPrice, clearCart } = useCart()
  const { user } = useAuth()
  const { placeOrder } = useOrders() // Ganti addOrder jadi placeOrder
  const router = useRouter()

  const [currentStep, setCurrentStep] = useState<CheckoutStep>("shipping")
  const [promoCode, setPromoCode] = useState("")
  const [promoApplied, setPromoApplied] = useState(false)
  const [discount, setDiscount] = useState(0)
  
  // State baru untuk loading saat submit order
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Shipping Form
  const [shippingForm, setShippingForm] = useState({
    fullName: user?.username || "",
    email: user?.email || "",
    address: "",
    city: "",
    state: "",
    zipCode: "",
    country: "United States",
  })

  // Shipping Method
  const [shippingMethod, setShippingMethod] = useState<"standard" | "express" | "overnight">("standard")

  // Payment Form
  const [paymentForm, setPaymentForm] = useState({
    cardName: "",
    cardNumber: "",
    expiry: "",
    cvv: "",
  })

  useEffect(() => {
    if (!user) {
      router.push("/login")
    }
    if (items.length === 0) {
      // Jika cart kosong, redirect, kecuali sedang di step konfirmasi
      if (currentStep !== "confirmation") {
        router.push("/cart")
      }
    }
  }, [user, items, router, currentStep])

  if (!user) {
    return null
  }

  // --- Kalkulasi Frontend (Hanya untuk Tampilan / Estimasi) ---
  // Kalkulasi final dan valid tetap dilakukan oleh Lambda
  const subtotal = getTotalPrice()
  const shippingCosts = {
    standard: subtotal > 50 ? 0 : 9.99,
    express: 19.99,
    overnight: 39.99,
  }

  const shipping = shippingCosts[shippingMethod]
  const tax = (subtotal - discount) * 0.1
  const total = subtotal - discount + shipping + tax

  const applyPromoCode = () => {
    if (promoCode.toUpperCase() === "SAVE10") {
      setDiscount(subtotal * 0.1)
      setPromoApplied(true)
    } else if (promoCode.toUpperCase() === "SAVE20") {
      setDiscount(subtotal * 0.2)
      setPromoApplied(true)
    } else {
      setPromoApplied(false)
      setDiscount(0)
    }
  }

  const handleShippingSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (
      shippingForm.fullName &&
      shippingForm.email &&
      shippingForm.address &&
      shippingForm.city &&
      shippingForm.state &&
      shippingForm.zipCode
    ) {
      setCurrentStep("payment")
    }
  }

  const handlePaymentSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (paymentForm.cardName && paymentForm.cardNumber && paymentForm.expiry && paymentForm.cvv) {
      setCurrentStep("review")
    }
  }

  // --- LOGIC UTAMA: INTEGRASI API GATEWAY ---
  const handlePlaceOrder = async () => {
    if (!user) return

    setIsSubmitting(true) // Aktifkan loading

    try {
      // Panggil function context yang menembak API Gateway
      await placeOrder({
        userId: user.id, // ID User Raw
        shippingAddress: shippingForm,
        shippingMethod: shippingMethod,
        promoCode: promoApplied ? promoCode : undefined,
      })

      // Jika sukses (tidak throw error):
      clearCart() // Kosongkan cart di frontend
      setCurrentStep("confirmation") // Pindah ke halaman sukses
    } catch (error: any) {
      console.error(error)
      // Tampilkan error (bisa diganti Toast)
      alert(`Checkout Failed: ${error.message || "Something went wrong"}`)
    } finally {
      setIsSubmitting(false) // Matikan loading
    }
  }

  return (
    <div className="bg-gradient-to-t from-gray-50 to-blue-100 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 py-12 ">
            <h1 className="text-4xl font-bold mb-8">Checkout</h1>

            {/* Progress Steps */}
            <div className="flex flex-wrap gap-2 mb-8 sm:mb-12">
              {(["shipping", "payment", "review", "confirmation"] as CheckoutStep[]).map((step, idx, arr) => (
                <div key={step} className="flex items-center flex-1">
                  <div
                    className={`flex items-center justify-center w-8 h-8 rounded-full font-semibold ${
                      currentStep === step
                        ? "bg-primary text-white"
                        : arr.indexOf(step) < arr.indexOf(currentStep)
                          ? "bg-green-500 text-white"
                          : "bg-neutral-200 text-neutral-600"
                    }`}
                  >
                    {arr.indexOf(step) < arr.indexOf(currentStep) ? "✓" : idx + 1}
                  </div>
                  <span className="text-sm font-medium ml-2 capitalize">{step}</span>
                  {idx < arr.length - 1 && <ChevronRight className="w-4 h-4 mx-2 text-neutral-400" />}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
              {/* Main Content */}
              <div className="lg:col-span-2">
                {currentStep === "shipping" && (
                  <form onSubmit={handleShippingSubmit} className="bg-white rounded-lg border border-border p-6 space-y-6">
                    <h2 className="text-2xl font-bold">Shipping Information</h2>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="col-span-2">
                        <label className="block text-sm font-medium mb-2">Full Name</label>
                        <input
                          type="text"
                          value={shippingForm.fullName}
                          onChange={(e) => setShippingForm({ ...shippingForm, fullName: e.target.value })}
                          className="w-full px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                          required
                        />
                      </div>

                      <div className="col-span-2">
                        <label className="block text-sm font-medium mb-2">Email</label>
                        <input
                          type="email"
                          value={shippingForm.email}
                          onChange={(e) => setShippingForm({ ...shippingForm, email: e.target.value })}
                          className="w-full px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                          required
                        />
                      </div>

                      <div className="col-span-2">
                        <label className="block text-sm font-medium mb-2">Address</label>
                        <input
                          type="text"
                          value={shippingForm.address}
                          onChange={(e) => setShippingForm({ ...shippingForm, address: e.target.value })}
                          className="w-full px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                          required
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium mb-2">City</label>
                        <input
                          type="text"
                          value={shippingForm.city}
                          onChange={(e) => setShippingForm({ ...shippingForm, city: e.target.value })}
                          className="w-full px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                          required
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium mb-2">State</label>
                        <input
                          type="text"
                          value={shippingForm.state}
                          onChange={(e) => setShippingForm({ ...shippingForm, state: e.target.value })}
                          className="w-full px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                          required
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium mb-2">Zip Code</label>
                        <input
                          type="text"
                          value={shippingForm.zipCode}
                          onChange={(e) => setShippingForm({ ...shippingForm, zipCode: e.target.value })}
                          className="w-full px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                          required
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium mb-2">Country</label>
                        <input
                          type="text"
                          value={shippingForm.country}
                          onChange={(e) => setShippingForm({ ...shippingForm, country: e.target.value })}
                          className="w-full px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                        />
                      </div>
                    </div>

                    {/* Shipping Method */}
                    <div className="border-t border-border pt-6">
                      <h3 className="font-semibold mb-4">Shipping Method</h3>
                      <div className="space-y-3">
                        {[
                          { value: "standard", label: "Standard (5-7 days)", cost: "$9.99" },
                          { value: "express", label: "Express (2-3 days)", cost: "$19.99" },
                          { value: "overnight", label: "Overnight", cost: "$39.99" },
                        ].map(({ value, label, cost }) => (
                          <label
                            key={value}
                            className="flex items-center p-3 border border-border rounded-lg cursor-pointer hover:bg-neutral-50"
                          >
                            <input
                              type="radio"
                              name="shipping"
                              value={value}
                              checked={shippingMethod === value}
                              onChange={(e) => setShippingMethod(e.target.value as typeof shippingMethod)}
                              className="mr-3"
                            />
                            <div className="flex-1">
                              <span className="font-medium">{label}</span>
                            </div>
                            {subtotal > 50 && value === "standard" ? (
                              <span className="text-green-600 font-semibold">FREE</span>
                            ) : (
                              <span className="text-neutral-600">{cost}</span>
                            )}
                          </label>
                        ))}
                      </div>
                    </div>

                    <Button type="submit" size="lg" className="w-full">
                      Continue to Payment
                    </Button>
                  </form>
                )}

                {currentStep === "payment" && (
                  <form onSubmit={handlePaymentSubmit} className="bg-white rounded-lg border border-border p-6 space-y-6">
                    <h2 className="text-2xl font-bold">Payment Method</h2>

                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium mb-2">Cardholder Name</label>
                        <input
                          type="text"
                          value={paymentForm.cardName}
                          onChange={(e) => setPaymentForm({ ...paymentForm, cardName: e.target.value })}
                          className="w-full px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                          required
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium mb-2">Card Number</label>
                        <input
                          type="text"
                          placeholder="1234 5678 9012 3456"
                          value={paymentForm.cardNumber}
                          onChange={(e) => setPaymentForm({ ...paymentForm, cardNumber: e.target.value })}
                          className="w-full px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                          required
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium mb-2">Expiry Date</label>
                          <input
                            type="text"
                            placeholder="MM/YY"
                            value={paymentForm.expiry}
                            onChange={(e) => setPaymentForm({ ...paymentForm, expiry: e.target.value })}
                            className="w-full px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                            required
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-medium mb-2">CVV</label>
                          <input
                            type="text"
                            placeholder="123"
                            value={paymentForm.cvv}
                            onChange={(e) => setPaymentForm({ ...paymentForm, cvv: e.target.value })}
                            className="w-full px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                            required
                          />
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-3">
                      <Button
                        type="button"
                        variant="outline"
                        className="flex-1 bg-transparent"
                        onClick={() => setCurrentStep("shipping")}
                        disabled={isSubmitting}
                      >
                        Back
                      </Button>
                      <Button type="submit" className="w-full sm:flex-1" disabled={isSubmitting}>
                        Review Order
                      </Button>
                    </div>
                  </form>
                )}

                {currentStep === "review" && (
                  <div className="bg-white rounded-lg border border-border p-6 space-y-6">
                    <h2 className="text-2xl font-bold">Review Your Order</h2>

                    {/* Order Items */}
                    <div className="border-t border-border pt-4">
                      <h3 className="font-semibold mb-4">Items</h3>
                      <div className="space-y-2">
                        {items.map((item) => (
                          <div key={item.productId} className="flex justify-between text-sm">
                            <span>
                              {item.name} x {item.quantity}
                            </span>
                            <span>${(item.price * item.quantity).toFixed(2)}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Shipping Info */}
                    <div className="border-t border-border pt-4">
                      <h3 className="font-semibold mb-2">Shipping To</h3>
                      <p className="text-sm text-neutral-600">
                        {shippingForm.address}, {shippingForm.city}, {shippingForm.state} {shippingForm.zipCode}
                      </p>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-3">
                      <Button
                        type="button"
                        variant="outline"
                        className="w-full sm:flex-1 bg-transparent"
                        onClick={() => setCurrentStep("payment")}
                        disabled={isSubmitting}
                      >
                        Back
                      </Button>
                      <Button
                        type="button"
                        onClick={handlePlaceOrder}
                        className="flex-1 w-full sm:w-auto"
                        disabled={isSubmitting}
                      >
                        {isSubmitting ? (
                          <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            Processing...
                          </>
                        ) : (
                          "Place Order"
                        )}
                      </Button>

                    </div>
                  </div>
                )}

                {currentStep === "confirmation" && (
                  <div className="bg-white rounded-lg border border-border p-6 space-y-6 text-center">
                    <div className="text-6xl mb-4">✓</div>
                    <h2 className="text-3xl font-bold">Order Confirmed!</h2>
                    <p className="text-neutral-600">
                      Thank you for your purchase. Youll receive an email confirmation shortly.
                    </p>
                    <Link href="/tracking">
                      <Button>View Your Orders</Button>
                    </Link>
                  </div>
                )}
              </div>

              {/* Order Summary Sidebar */}
              <div className="bg-white rounded-lg border border-border p-6 h-fit order-first lg:order-last">
                <h3 className="text-xl font-bold mb-4">Order Summary</h3>

                <div className="space-y-3 border-b border-border pb-4 mb-4">
                  <div className="flex justify-between text-sm">
                    <span>Subtotal</span>
                    <span>${subtotal.toFixed(2)}</span>
                  </div>

                  {promoApplied && (
                    <div className="flex justify-between text-sm text-green-600">
                      <span>Discount ({promoCode})</span>
                      <span>-${discount.toFixed(2)}</span>
                    </div>
                  )}

                  <div className="flex justify-between text-sm">
                    <span>Shipping</span>
                    <span>{shipping === 0 ? "FREE" : `$${shipping.toFixed(2)}`}</span>
                  </div>

                  <div className="flex justify-between text-sm">
                    <span>Tax (Est. 10%)</span>
                    <span>${tax.toFixed(2)}</span>
                  </div>
                </div>

                <div className="flex justify-between text-lg font-bold mb-6">
                  <span>Total</span>
                  <span>${total.toFixed(2)}</span>
                </div>

                {currentStep === "review" && (
                  <div className="space-y-3 border-t border-border pt-4">
                    <div>
                      <label className="block text-sm font-medium mb-2">Promo Code</label>
                      <div className="flex flex-col sm:flex-row gap-2">
                        <input
                          type="text"
                          value={promoCode}
                          onChange={(e) => setPromoCode(e.target.value.toUpperCase())}
                          placeholder="SAVE10"
                          className="flex-1 px-2 py-2 border border-border rounded-lg text-sm"
                        />
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={applyPromoCode}
                          className="w-full sm:w-auto"
                        >
                          Apply
                        </Button>
                      </div>
                      <p className="text-xs text-neutral-500 mt-2">Try: SAVE10 or SAVE20</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
    </div>
    
  )
}