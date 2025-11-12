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
}

export const products: Product[] = [
  {
    id: "1",
    name: "Premium Wireless Headphones",
    description: "High-quality sound with noise cancellation and 30-hour battery life",
    price: 199.99,
    image: "/wireless-headphones.png",
    category: "Electronics",
    stock: 45,
    rating: 4.8,
    reviews: 324,
  },
  {
    id: "2",
    name: "Ergonomic Office Chair",
    description: "Comfortable chair with lumbar support for all-day work",
    price: 299.99,
    image: "/ergonomic-office-chair.png",
    category: "Furniture",
    stock: 28,
    rating: 4.6,
    reviews: 189,
  },
  {
    id: "3",
    name: "Portable Phone Stand",
    description: "Adjustable stand compatible with all smartphones",
    price: 24.99,
    image: "/phone-stand.jpg",
    category: "Accessories",
    stock: 120,
    rating: 4.5,
    reviews: 412,
  },
  {
    id: "4",
    name: "Mechanical Keyboard RGB",
    description: "Gaming keyboard with customizable RGB lighting",
    price: 149.99,
    image: "/mechanical-keyboard.png",
    category: "Electronics",
    stock: 56,
    rating: 4.7,
    reviews: 267,
  },
  {
    id: "5",
    name: "USB-C Cable 3-Pack",
    description: "Durable cables for charging and data transfer",
    price: 19.99,
    image: "/usb-cable.png",
    category: "Accessories",
    stock: 200,
    rating: 4.4,
    reviews: 523,
  },
  {
    id: "6",
    name: "4K Webcam",
    description: "Professional webcam with auto-focus and noise reduction",
    price: 129.99,
    image: "/classic-webcam.png",
    category: "Electronics",
    stock: 32,
    rating: 4.9,
    reviews: 156,
  },
]

export function getProductById(id: string): Product | undefined {
  return products.find((p) => p.id === id)
}

export function getProductsByCategory(category: string): Product[] {
  return products.filter((p) => p.category === category)
}

export const categories = ["All", "Electronics", "Furniture", "Accessories"]
