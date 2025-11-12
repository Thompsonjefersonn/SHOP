"use client"

import { useAuth } from "@/lib/auth-context"
import { useOrders } from "@/lib/order-context"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import Link from "next/link"

export default function AdminOrderDetailPage({ params }: { params: { id: string } }) {
  const { user } = useAuth()
  const { getOrderById, updateOrderStatus } = useOrders()
  const router = useRouter()
  const order = getOrderById(params.id)
  const [selectedStatus, setSelectedStatus] = useState(order?.status || "pending")

  useEffect(() => {
    if (!user || user.role !== "admin") {
      router.push("/")
    }
  }, [user, router])

  if (!user || user.role !== "admin" || !order) {
    return null
  }

  const handleStatusChange = () => {
    updateOrderStatus(order.id, selectedStatus as any)
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <Link href="/admin/orders" className="text-primary hover:underline mb-8 block">
        ← Back to Orders
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Order Details */}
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

          {/* Order Items */}
          <div className="bg-white rounded-lg border border-border p-6">
            <h2 className="text-xl font-bold mb-4">Order Items</h2>
            <div className="space-y-3">
              {order.items.map((item, idx) => (
                <div key={idx} className="flex justify-between items-center pb-3 border-b border-border last:border-0">
                  <div>
                    <p className="font-medium">{item.name}</p>
                    <p className="text-sm text-neutral-600">Qty: {item.quantity}</p>
                  </div>
                  <p className="font-semibold">${(item.price * item.quantity).toFixed(2)}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Status Update */}
          <div className="bg-white rounded-lg border border-border p-6">
            <h3 className="text-lg font-bold mb-4">Update Status</h3>
            <div className="space-y-3">
              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                className="w-full px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
              >
                <option value="pending">Pending</option>
                <option value="confirmed">Confirmed</option>
                <option value="shipped">Shipped</option>
                <option value="delivered">Delivered</option>
              </select>
              <Button onClick={handleStatusChange} className="w-full">
                Update Status
              </Button>
            </div>
          </div>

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
                  <span>Discount</span>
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
            <p className="text-sm capitalize">
              {order.shippingMethod === "standard"
                ? "Standard (5-7 days)"
                : order.shippingMethod === "express"
                  ? "Express (2-3 days)"
                  : "Overnight"}
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
