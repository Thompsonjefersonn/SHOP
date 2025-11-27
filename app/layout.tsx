import type React from "react"
import type { Metadata } from "next"
import { Geist, Geist_Mono } from "next/font/google"
import "./globals.css"
import { AuthProvider } from "@/lib/auth-context"
import { CartProvider } from "@/lib/cart-context"
import { OrderProvider } from "@/lib/order-context"
import { ReviewProvider } from "@/lib/review-context"
import { ProductProvider } from "@/lib/product-context"
import Navigation from "@/components/navigation"

// 1. Import ini WAJIB ADA (Jembatan ke Amplify)
import ConfigureAmplifyClientSide from "@/components/ConfigureAmplifyClientSide"

const geistSans = Geist({ subsets: ["latin"] })
const geistMono = Geist_Mono({ subsets: ["latin"] })

export const metadata: Metadata = {
  title: "ShopHub - Premium E-commerce Platform",
  description: "Shop the best products online with secure checkout",
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={`${geistSans.className} bg-background text-foreground`}>
        
        {/* 2. Pasang Komponennya DI SINI (Di dalam body) */}
        <ConfigureAmplifyClientSide />

        <AuthProvider>
          <CartProvider>
            <OrderProvider>
              <ReviewProvider>
                <ProductProvider>
                  <Navigation />
                  <main className="min-h-screen">{children}</main>
                  <footer className="border-t border-border bg-neutral-50 py-8 mt-12">
                    <div className="max-w-7xl mx-auto px-4 text-center text-sm text-neutral-600">
                      <p>© 2025 ShopHub. All rights reserved. Made with Next.js</p>
                    </div>
                  </footer>
                </ProductProvider>
              </ReviewProvider>
            </OrderProvider>
          </CartProvider>
        </AuthProvider>
      </body>
    </html>
  )
}