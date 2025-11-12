"use client"

import Link from "next/link"
import { Button } from "@/components/ui/button"
import { ChevronRight, Clock, CheckCircle, Package, Truck } from "lucide-react"
import type { Order } from "@/lib/order-context"

interface OrderTrackingCardProps {
  order: Order
}

export default function OrderTrackingCard({ order }: OrderTrackingCardProps) {
  // Calculate estimated delivery date based on shipping method and creation date
  const getEstimatedDelivery = () => {
    const createdDate = new Date(order.createdAt)
    const daysToAdd = order.shippingMethod === "standard" ? 6 : order.shippingMethod === "express" ? 3 : 1
    const estimatedDate = new Date(createdDate.getTime() + daysToAdd * 24 * 60 * 60 * 1000)
    return estimatedDate.toLocaleDateString()
  }

  // Get status info
  const getStatusInfo = () => {
    switch (order.status) {
      case "pending":
        return {
          label: "Pending",
          color: "bg-yellow-100 text-yellow-800",
          icon: Clock,
          description: "Order is being prepared",
        }
      case "confirmed":
        return {
          label: "Confirmed",
          color: "bg-blue-100 text-blue-800",
          icon: CheckCircle,
          description: "Order has been confirmed",
        }
      case "shipped":
        return {
          label: "Shipped",
          color: "bg-blue-100 text-blue-800",
          icon: Truck,
          description: "Your order is on the way",
        }
      case "delivered":
        return {
          label: "Delivered",
          color: "bg-green-100 text-green-800",
          icon: CheckCircle,
          description: "Order has been delivered",
        }
      default:
        return {
          label: "Unknown",
          color: "bg-neutral-100 text-neutral-800",
          icon: Package,
          description: "Unknown status",
        }
    }
  }

  const statusInfo = getStatusInfo()
  const StatusIcon = statusInfo.icon

  return (
    <div className="bg-white rounded-lg border border-border p-6 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-2">
            <h3 className="font-semibold text-lg">Order #{order.id.slice(0, 8)}</h3>
            <span
              className={`px-3 py-1 rounded-full text-xs font-semibold flex items-center gap-1 ${statusInfo.color}`}
            >
              <StatusIcon className="w-3 h-3" />
              {statusInfo.label}
            </span>
          </div>
          <p className="text-sm text-neutral-600">{statusInfo.description}</p>
        </div>
        <div className="text-right">
          <p className="font-semibold text-lg">${order.total.toFixed(2)}</p>
          <p className="text-xs text-neutral-600">{new Date(order.createdAt).toLocaleDateString()}</p>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="mb-4">
        <div className="flex items-center justify-between mb-2">
          <div className="flex-1">
            <div className="h-2 bg-neutral-200 rounded-full overflow-hidden">
              <div
                className="h-full bg-primary transition-all duration-300"
                style={{
                  width:
                    order.status === "pending"
                      ? "25%"
                      : order.status === "confirmed"
                        ? "50%"
                        : order.status === "shipped"
                          ? "75%"
                          : "100%",
                }}
              />
            </div>
          </div>
        </div>
        <div className="grid grid-cols-4 gap-2 text-xs text-neutral-600 font-medium">
          <div className="text-center">
            <span
              className={
                order.status !== "pending" &&
                order.status !== "confirmed" &&
                order.status !== "shipped" &&
                order.status !== "delivered"
                  ? ""
                  : order.status === "pending"
                    ? "text-primary"
                    : ""
              }
            >
              Order Placed
            </span>
          </div>
          <div className="text-center">
            <span className={order.status === "pending" ? "" : "text-primary"}>Confirmed</span>
          </div>
          <div className="text-center">
            <span className={order.status === "pending" || order.status === "confirmed" ? "" : "text-primary"}>
              Shipped
            </span>
          </div>
          <div className="text-center">
            <span className={order.status === "delivered" ? "text-green-600 font-semibold" : ""}>Delivered</span>
          </div>
        </div>
      </div>

      {/* Details Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4 pb-4 border-t border-border pt-4">
        <div>
          <p className="text-xs text-neutral-600 mb-1">Shipping Method</p>
          <p className="font-medium text-sm">
            {order.shippingMethod === "standard"
              ? "Standard (5-7 days)"
              : order.shippingMethod === "express"
                ? "Express (2-3 days)"
                : "Overnight"}
          </p>
        </div>
        <div>
          <p className="text-xs text-neutral-600 mb-1">Estimated Delivery</p>
          <p className="font-medium text-sm">{getEstimatedDelivery()}</p>
        </div>
        <div>
          <p className="text-xs text-neutral-600 mb-1">Items</p>
          <p className="font-medium text-sm">
            {order.items.length} item{order.items.length !== 1 ? "s" : ""}
          </p>
        </div>
      </div>

      {/* Items Preview */}
      <div className="mb-4 pb-4 border-t border-border pt-4">
        <div className="flex flex-wrap gap-2">
          {order.items.map((item, idx) => (
            <span key={idx} className="text-xs px-2 py-1 bg-neutral-100 rounded">
              {item.name} x{item.quantity}
            </span>
          ))}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex gap-2">
        <Link href={`/orders/${order.id}`} className="flex-1">
          <Button variant="outline" className="w-full justify-between bg-transparent">
            View Details
            <ChevronRight className="w-4 h-4" />
          </Button>
        </Link>
        {order.status === "delivered" && (
          <Link href={`/products/${order.items[0]?.productId}#reviews`}>
            <Button variant="ghost" size="sm">
              Leave Review
            </Button>
          </Link>
        )}
      </div>
    </div>
  )
}
