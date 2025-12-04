"use client"

import type React from "react"

import { useState } from "react"
import { useReviews } from "@/lib/review-context"
import { useAuth } from "@/lib/auth-context"
import { useOrders } from "@/lib/order-context"
import { Button } from "@/components/ui/button"
import { Star } from "lucide-react"

interface ProductReviewsProps {
  productId: string
}

export default function ProductReviews({ productId }: ProductReviewsProps) {
  const { reviews: allReviews, addReview } = useReviews()
  const { user } = useAuth()
  const { orders } = useOrders()
  const [showForm, setShowForm] = useState(false)
  const [rating, setRating] = useState(5)
  const [title, setTitle] = useState("")
  const [comment, setComment] = useState("")
  const [submitted, setSubmitted] = useState(false)

  const productReviews = allReviews
    .filter((r) => r.productId === productId)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())

  // Check if user has purchased this product
  const hasPurchased = orders.some(
    (order) =>
      order.userId === user?.id &&
      order.status === "delivered" &&
      order.items.some((item) => item.productId === productId),
  )

  const userReview = productReviews.find((r) => r.userId === user?.id)

  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault()

    if (!user || !title.trim() || !comment.trim()) return

    const newReview = {
      id: `review-${Date.now()}`,
      productId,
      userId: user.id,
      userName: user.email?.split("@")[0] ?? "Anonymous",
      rating,
      title,
      comment,
      verified: hasPurchased,
      createdAt: new Date().toISOString(),
    }

    addReview(newReview)
    setTitle("")
    setComment("")
    setRating(5)
    setSubmitted(true)
    setShowForm(false)

    setTimeout(() => setSubmitted(false), 3000)
  }

  return (
    <div className="space-y-6">
      {/* Reviews Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">Customer Reviews ({productReviews.length})</h2>
        {user && !userReview && (
          <Button onClick={() => setShowForm(!showForm)} variant={showForm ? "default" : "outline"}>
            {showForm ? "Cancel" : "Write a Review"}
          </Button>
        )}
      </div>

      {/* Review Form */}
      {showForm && user && (
        <form onSubmit={handleSubmitReview} className="bg-neutral-50 rounded-lg p-6 space-y-4 border border-border">
          <div>
            <label className="block text-sm font-semibold mb-2">Rating</label>
            <div className="flex gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  className="p-0 hover:scale-110 transition"
                >
                  <Star
                    className={`w-6 h-6 ${star <= rating ? "fill-yellow-400 text-yellow-400" : "text-neutral-300"}`}
                  />
                </button>
              ))}
            </div>
          </div>

          <div>
            <label htmlFor="title" className="block text-sm font-semibold mb-2">
              Review Title
            </label>
            <input
              id="title"
              type="text"
              placeholder="Summarize your review"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
              required
            />
          </div>

          <div>
            <label htmlFor="comment" className="block text-sm font-semibold mb-2">
              Your Review
            </label>
            <textarea
              id="comment"
              placeholder="Share your experience with this product..."
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              rows={4}
              className="w-full px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary resize-none"
              required
            />
          </div>

          {!hasPurchased && (
            <p className="text-xs text-neutral-600 bg-yellow-50 px-3 py-2 rounded border border-yellow-200">
              Note: Only verified purchases will show a badge
            </p>
          )}

          <Button type="submit" className="w-full">
            Submit Review
          </Button>
        </form>
      )}

      {/* Success Message */}
      {submitted && (
        <div className="bg-green-50 border border-green-200 text-green-800 px-4 py-3 rounded-lg text-sm">
          Thank you for your review!
        </div>
      )}

      {/* Reviews List */}
      <div className="space-y-4">
        {productReviews.length === 0 ? (
          <p className="text-neutral-600 text-center py-8">No reviews yet. Be the first to review this product!</p>
        ) : (
          productReviews.map((review) => (
            <div key={review.id} className="bg-white border border-border rounded-lg p-4 space-y-3">
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <p className="font-semibold">{review.userName}</p>
                    {review.verified && (
                      <span className="bg-green-100 text-green-800 text-xs px-2 py-0.5 rounded">Verified Purchase</span>
                    )}
                  </div>
                  <p className="text-xs text-neutral-600">{new Date(review.createdAt).toLocaleDateString()}</p>
                </div>
                <div className="flex gap-0.5">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className="w-3 h-3" fill={i < review.rating ? "currentColor" : "none"} />
                  ))}
                </div>
              </div>

              <div>
                <p className="font-semibold">{review.title}</p>
                <p className="text-sm text-neutral-600 mt-1">{review.comment}</p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
