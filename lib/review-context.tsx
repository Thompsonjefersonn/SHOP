"use client"

import type React from "react"
import { createContext, useContext, useState, useEffect } from "react"

export interface Review {
  id: string
  productId: string
  userId: string
  userName: string
  rating: number
  title: string
  comment: string
  verified: boolean
  createdAt: string
}

interface ReviewContextType {
  reviews: Review[]
  addReview: (review: Review) => void
  getReviewsByProductId: (productId: string) => Review[]
  getProductAverageRating: (productId: string) => number
}

const ReviewContext = createContext<ReviewContextType | undefined>(undefined)

export function ReviewProvider({ children }: { children: React.ReactNode }) {
  const [reviews, setReviews] = useState<Review[]>([])

  useEffect(() => {
    const storedReviews = localStorage.getItem("reviews")
    if (storedReviews) {
      setReviews(JSON.parse(storedReviews))
    }
  }, [])

  useEffect(() => {
    localStorage.setItem("reviews", JSON.stringify(reviews))
  }, [reviews])

  const addReview = (review: Review) => {
    setReviews((prevReviews) => [...prevReviews, review])
  }

  const getReviewsByProductId = (productId: string) => {
    return reviews.filter((review) => review.productId === productId)
  }

  const getProductAverageRating = (productId: string) => {
    const productReviews = getReviewsByProductId(productId)
    if (productReviews.length === 0) return 0
    const average = productReviews.reduce((sum, review) => sum + review.rating, 0) / productReviews.length
    return Math.round(average * 10) / 10
  }

  return (
    <ReviewContext.Provider value={{ reviews, addReview, getReviewsByProductId, getProductAverageRating }}>
      {children}
    </ReviewContext.Provider>
  )
}

export function useReviews() {
  const context = useContext(ReviewContext)
  if (!context) {
    throw new Error("useReviews must be used within ReviewProvider")
  }
  return context
}
