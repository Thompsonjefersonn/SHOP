"use client"

import { useAuth } from "@/lib/auth-context"
import { useOrders } from "@/lib/order-context"
import { useRouter } from "next/navigation"
import { useEffect } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Package, Truck, CheckCircle } from "lucide-react"

export default function OrderDetailPage({ params }: { params: { id: string } }) {
  const { user } = useAuth()
  const { getOrderById } = useOrders()
  const router = useRouter()
  const order = getOrderById(params.id)

  useEffect(() => {
    if (!user) {
      router.push("/login")
      return
    }
    if (order && order.userId !== user.id) {
      router.push("/orders")
    }
  }, [user, order, router])

  if (!user || !order) {
    return null
  }

  const statusSteps = [
    { status: "pending", label: "Order Placed", icon: CheckCircle },
    { status: "confirmed", label: "Confirmed", icon: CheckCircle },
    { status: "shipped", label: "Shipped", icon: Truck },
    { status: "delivered", label: "Delivered", icon: Package },
  ]

  const currentStatusIndex = statusSteps.findIndex((s) => s.status === order.status)

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <Link href="/orders" className="text-primary hover:underline mb-8 block">
        ← Back to Orders
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Order Header */}
          <div className="bg-white rounded-lg border border-border p-6">
            <div className="flex items-center justify-between mb-4">
              <h1 className="text-3xl font-bold">Order #{order.id.slice(0, 8)}</h1>
              <span
                className={`px-4 py-2 rounded-full text-sm font-semibold ${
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

          {/* Order Timeline */}
          <div className="bg-white rounded-lg border border-border p-6">
            <h2 className="text-xl font-bold mb-6">Delivery Status</h2>
            <div className="space-y-4">
              {statusSteps.map((step, idx) => {
                const Icon = step.icon
                const isCompleted = idx <= currentStatusIndex
                const isCurrent = idx === currentStatusIndex

                return (
                  <div key={step.status} className="flex items-start gap-4">
                    <div className="flex flex-col items-center">
                      <div
                        className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${
                          isCompleted ? "bg-green-500 text-white" : "bg-neutral-200 text-neutral-600"
                        }`}
                      >
                        {isCompleted ? "✓" : idx + 1}
                      </div>
                      {idx < statusSteps.length - 1 && (
                        <div className={`w-0.5 h-12 ${isCompleted ? "bg-green-500" : "bg-neutral-200"}`} />
                      )}
                    </div>
                    <div>
                      <p className={`font-semibold ${isCurrent ? "text-green-600" : ""}`}>{step.label}</p>
                      <p className="text-sm text-neutral-600">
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
            <div className="space-y-3">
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
              <p className="font-semibold">{order.shippingAddress.fullName}</p>
              <p>{order.shippingAddress.address}</p>
              <p>
                {order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.zipCode}
              </p>
              <p>{order.shippingAddress.country}</p>
              <p className="text-neutral-600">{order.shippingAddress.email}</p>
            </div>
          </div>

          {/* Leave Reviews section for delivered orders */}
          {order.status === "delivered" && (
            <div className="bg-white rounded-lg border border-border p-6">
              <h2 className="text-xl font-bold mb-4">Leave Reviews</h2>
              <p className="text-sm text-neutral-600 mb-4">
                Help other customers by sharing your experience with purchased items
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {order.items.map((item) => (
                  <Link key={item.productId} href={`/products/${item.productId}#reviews`}>
                    <Button variant="outline" className="w-full text-left justify-start bg-transparent">
                      Review: {item.name}
                    </Button>
                  </Link>
                ))}
              </div>
            </div>
          )}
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
              {order.discount && (
                <div className="flex justify-between text-green-600">
                  <span>Discount ({order.promoCode})</span>
                  <span className="font-semibold">-${order.discount.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span>Tax</span>
                <span className="font-semibold">${order.tax.toFixed(2)}</span>
              </div>
              <div className="border-t border-border pt-3 flex justify-between">
                <span className="font-bold">Total</span>
                <span className="font-bold text-lg">${order.total.toFixed(2)}</span>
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
            <p className="text-xs text-neutral-600 mt-2">
              Expected delivery in{" "}
              {order.shippingMethod === "standard"
                ? "5-7 days"
                : order.shippingMethod === "express"
                  ? "2-3 days"
                  : "1 day"}
            </p>
          </div>

          {/* Actions */}
          <div className="bg-white rounded-lg border border-border p-6">
            <Link href="/products">
              <Button className="w-full">Continue Shopping</Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
