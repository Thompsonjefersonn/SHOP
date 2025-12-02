"use client"

import { useAuth } from "@/lib/auth-context"
import { useOrders } from "@/lib/order-context"
import { useRouter } from "next/navigation"
import { useEffect, use, useMemo } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Package, Truck, CheckCircle, ArrowLeft, RefreshCw } from "lucide-react"

// FIX: params harus Promise di Next.js 15
export default function OrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  
  const { user } = useAuth()
  const router = useRouter()
  
  // Ambil orders dan fungsi refresh dari context
  const { orders, isLoading, refreshOrders } = useOrders() 

  // Cari order di memory
  const order = useMemo(() => {
    return orders.find((o) => o.id === id)
  }, [orders, id])

  // PENTING: Jika order tidak ketemu dan tidak sedang loading,
  // coba refresh data dari server (handle kasus user tekan F5)
  useEffect(() => {
    if (user && !order && !isLoading && orders.length === 0) {
      console.log("Order not found in cache, refreshing from server...")
      refreshOrders()
    }
  }, [user, order, isLoading, orders.length, refreshOrders])

  // Redirect jika tidak login
  useEffect(() => {
    // Beri sedikit delay atau pastikan benar-benar selesai loading
    if (!user && !isLoading) {
      // router.push("/login") // Uncomment jika ingin strict redirect
    }
  }, [user, isLoading, router])

  // TAMPILAN LOADING
  if (isLoading && !order) {
    return (
      <div className="flex h-screen items-center justify-center flex-col gap-4">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        <p className="text-neutral-500">Syncing with database...</p>
      </div>
    )
  }

  // TAMPILAN JIKA TIDAK KETEMU (Setelah loading selesai)
  if (!order && !isLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12 text-center">
        <h1 className="text-2xl font-bold mb-4">Order Not Found</h1>
        <p className="text-neutral-600 mb-6">We couldn't find the order ID #{id}</p>
        <div className="flex justify-center gap-4">
            <Link href="/orders">
                <Button variant="outline">
                    <ArrowLeft className="mr-2 h-4 w-4" /> Back to Orders
                </Button>
            </Link>
            <Button onClick={() => refreshOrders()}>
                <RefreshCw className="mr-2 h-4 w-4" /> Try Refreshing
            </Button>
        </div>
      </div>
    )
  }

  // Guard clause agar TypeScript aman di bawah
  if (!order) return null;

  const statusSteps = [
    { status: "pending", label: "Order Placed", icon: CheckCircle },
    { status: "confirmed", label: "Confirmed", icon: CheckCircle },
    { status: "shipped", label: "Shipped", icon: Truck },
    { status: "delivered", label: "Delivered", icon: Package },
  ]

  const currentStatusIndex = statusSteps.findIndex((s) => s.status === order.status)

  return (
    <div className="bg-gradient-to-t from-gray-50 to-blue-100">
        <div className="max-w-7xl mx-auto px-4 py-12">
      <Link href="/tracking" className="text-primary hover:underline mb-8 inline-flex items-center">
        <ArrowLeft className="mr-2 h-4 w-4" /> Back to Orders
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Order Header */}
          <div className="bg-white rounded-lg border border-border p-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-4 gap-2">
              <h1 className="text-3xl font-bold">Order #{order.id.slice(0, 8)}</h1>
              <span
                className={`px-4 py-2 rounded-full text-sm font-semibold text-center w-fit ${
                  order.status === "confirmed"
                    ? "bg-green-100 text-green-800"
                    : order.status === "pending"
                      ? "bg-yellow-100 text-yellow-800"
                      : order.status === "shipped"
                        ? "bg-blue-100 text-blue-800"
                        : "bg-purple-100 text-purple-800"
                }`}
              >
                {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
              </span>
            </div>
            <p className="text-neutral-600">
              Placed on {new Date(order.createdAt).toLocaleDateString()} at{" "}
              {new Date(order.createdAt).toLocaleTimeString()}
            </p>
          </div>

          {/* Timeline Status */}
          <div className="bg-white rounded-lg border border-border p-6">
            <h2 className="text-xl font-bold mb-6">Delivery Status</h2>
            <div className="space-y-4">
              {statusSteps.map((step, idx) => {
                const isCompleted = idx <= currentStatusIndex
                const isCurrent = idx === currentStatusIndex

                return (
                  <div key={step.status} className="flex items-start gap-4">
                    <div className="flex flex-col items-center">
                      <div
                        className={`w-8 h-8 md:w-10 md:h-10 rounded-full flex items-center justify-center font-bold text-sm md:text-base ${
                          isCompleted ? "bg-green-500 text-white" : "bg-neutral-200 text-neutral-600"
                        }`}
                      >
                        {isCompleted ? "✓" : idx + 1}
                      </div>
                      {idx < statusSteps.length - 1 && (
                        <div className={`w-0.5 h-8 md:h-12 ${isCompleted ? "bg-green-500" : "bg-neutral-200"}`} />
                      )}
                    </div>
                    <div>
                      <p className={`font-semibold ${isCurrent ? "text-green-600" : ""}`}>{step.label}</p>
                      <p className="text-xs md:text-sm text-neutral-600">
                        {isCurrent ? "In progress" : isCompleted ? "Completed" : "Pending"}
                      </p>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Order Items */}
          <div className="bg-white rounded-lg border border-border p-6">
            <h2 className="text-xl font-bold mb-4">Order Items</h2>
            <div className="space-y-4">
              {order.items.map((item, idx) => (
                <div key={idx} className="flex justify-between items-center pb-3 border-b border-border last:border-0">
                  <div>
                    <p className="font-medium">{item.name}</p>
                    <p className="text-sm text-neutral-600">
                      ${item.price.toFixed(2)} x {item.quantity}
                    </p>
                  </div>
                  <p className="font-semibold">${(item.price * item.quantity).toFixed(2)}</p>
                </div>
              ))}
            </div>
          </div>

           {/* Shipping Address */}
           <div className="bg-white rounded-lg border border-border p-6">
            <h2 className="text-xl font-bold mb-4">Shipping Address</h2>
            <div className="space-y-2 text-sm">
              <p className="font-semibold text-base">{order.shippingAddress.fullName}</p>
              <p>{order.shippingAddress.address}</p>
              <p>
                {order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.zipCode}
              </p>
              <p>{order.shippingAddress.country}</p>
              <p className="text-neutral-600 mt-2">{order.shippingAddress.email}</p>
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Order Summary */}
          <div className="bg-white rounded-lg border border-border p-6">
            <h3 className="text-lg font-bold mb-4">Order Summary</h3>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="font-semibold">${order.subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Shipping</span>
                <span className="font-semibold">{order.shipping === 0 ? "FREE" : `$${order.shipping.toFixed(2)}`}</span>
              </div>
              
              {/* LOGIC DISCOUNT FIX */}
              {(order.discount || 0) > 0 && (
                <div className="flex justify-between text-green-600">
                  <span>Discount ({order.promoCode || 'PROMO'})</span>
                  <span className="font-semibold">-${(order.discount || 0).toFixed(2)}</span>
                </div>
              )}

              <div className="flex justify-between">
                <span>Tax</span>
                <span className="font-semibold">${order.tax.toFixed(2)}</span>
              </div>
              <div className="border-t border-border pt-3 flex justify-between items-center">
                <span className="font-bold text-base">Total</span>
                <span className="font-bold text-xl">${order.total.toFixed(2)}</span>
              </div>
            </div>
          </div>

          {/* Shipping Method */}
          <div className="bg-white rounded-lg border border-border p-6">
            <h3 className="text-lg font-bold mb-4">Shipping Method</h3>
            <p className="text-sm capitalize font-medium">
              {order.shippingMethod === "standard"
                ? "Standard (5-7 days)"
                : order.shippingMethod === "express"
                  ? "Express (2-3 days)"
                  : "Overnight"}
            </p>
          </div>

          {/* Actions */}
          <div className="bg-white rounded-lg border border-border p-6 space-y-3">
             {order.status === "delivered" && (
                <div className="space-y-2 mb-4">
                    <p className="text-sm font-semibold">Review Items</p>
                    {order.items.map((item) => (
                        <Link key={item.productId} href={`/products/${item.productId}#reviews`} className="block">
                            <Button variant="outline" size="sm" className="w-full justify-start">
                                ★ Review {item.name.split(" ")[0]}
                            </Button>
                        </Link>
                    ))}
                </div>
             )}
            
            <Link href="/products" className="block">
              <Button className="w-full">Continue Shopping</Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
    </div>
    
  )
}