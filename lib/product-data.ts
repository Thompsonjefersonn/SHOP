export interface Product {
  id: string
  name: string
  description: string
  price: number
  image: string
  category: string
  stock: number
  rating: number
  reviews: number
  imageKey?: string
}

// simpan base URL API Gateway kamu
const API_URL = process.env.NEXT_PUBLIC_API_URL

// ambil 1 product berdasarkan id
export async function getProductById(id: string): Promise<Product | null> {
  try {
    const res = await fetch(`${API_URL}/products/${id}`, { cache: "no-store" })

    if (!res.ok) {
      console.error("Product not found:", id)
      return null
    }

    return res.json()
  } catch (err) {
    console.error("Error fetching product:", err)
    return null
  }
}

// ambil semua produk
export async function getAllProducts(): Promise<Product[]> {
  try {
    const res = await fetch(`${API_URL}/products`, { cache: "no-store" })

    if (!res.ok) {
      console.error("Failed to fetch product list")
      return []
    }

    return res.json()
  } catch (err) {
    console.error("Error:", err)
    return []
  }
}

// Ambil produk berdasarkan category (di filter di FE)
export async function getProductsByCategory(category: string): Promise<Product[]> {
  const products = await getAllProducts()

  if (category === "All") return products

  return products.filter((p) => p.category === category)
}

export const categories = ["All", "Electronics", "Furniture", "Accessories"]
