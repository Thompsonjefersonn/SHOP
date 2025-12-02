"use client";

import Link from "next/link";
import { useAuth } from "@/lib/auth-context";
import { useCart } from "@/lib/cart-context";
import { ShoppingCart, LogOut, LogIn, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState, useEffect, useRef } from "react";


export default function Navigation() {
  const { user, isLoading, logout } = useAuth();
  const cart = useCart();
  const totalItems = typeof cart?.getTotalItems === "function" ? cart.getTotalItems() : 0;

  const [open, setOpen] = useState(false);
const menuRef = useRef<HTMLDivElement | null>(null);

  // auto-close saat klik diluar area menu (mobile)
  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (
        open &&
        menuRef.current &&
        !menuRef.current.contains(e.target as Node) &&
        window.innerWidth < 768 
      ) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, [open]);

  return (
    <nav className="bg-white border-b border-border sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
        <Link href="/" className="text-xl font-bold text-primary">
          ShopHub
        </Link>

        {/* ===== DESKTOP MENU ===== */}
        <div className="hidden md:flex items-center gap-6">
          <Link href="/products" className="text-sm hover:text-primary transition-colors">
            Shop
          </Link>

          {!isLoading && user && (
            <Link href="/tracking" className="text-sm hover:text-primary transition-colors">
              Track Orders
            </Link>
          )}

          {!isLoading && user?.role === "admin" && (
            <Link href="/admin" className="text-sm hover:text-primary transition-colors">
              Admin
            </Link>
          )}

          <Link href="/cart" className="relative hover:text-primary transition-colors">
            <ShoppingCart className="w-5 h-5" />
            {totalItems > 0 && (
              <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                {totalItems}
              </span>
            )}
          </Link>

          {isLoading ? (
            <div className="h-8 w-20 rounded bg-neutral-100 animate-pulse" />
          ) : user ? (
            <div className="flex items-center gap-3">
              <span className="text-sm">{user.name ?? user.email ?? "User"}</span>
              <Button
                onClick={() => logout()}
                variant="outline"
                size="sm"
                className="flex items-center gap-2 bg-transparent"
              >
                <LogOut className="w-4 h-4" />
                Logout
              </Button>
            </div>
          ) : (
            <Link href="/login">
              <Button size="sm" className="flex items-center gap-2">
                <LogIn className="w-4 h-4" />
                Login
              </Button>
            </Link>
          )}
        </div>

        {/* ===== MOBILE BURGER ===== */}
        <button
          className="md:hidden"
          onClick={() => setOpen((prev) => !prev)}
          aria-label="Toggle navigation"
        >
          {open ? (
            <svg
              className="w-6 h-6 transition-all duration-300"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          ) : (
            <Menu className="w-6 h-6 transition-all duration-900" />
          )}
        </button>

      </div>

      {/* ===== MOBILE DROPDOWN ===== */}
      <div
        ref={menuRef}
        className={`md:hidden bg-white border-t border-border px-4 pb-4 space-y-4 overflow-hidden transition-all duration-300
          ${open ? "max-h-96 opacity-100 translate-y-0" : "max-h-0 opacity-0 -translate-y-2"}
        `}
      >
        <Link href="/products" className="block text-sm hover:text-primary transition-colors">
          Shop
        </Link>

        {!isLoading && user && (
          <Link href="/tracking" className="block text-sm hover:text-primary transition-colors">
            Track Orders
          </Link>
        )}

        {!isLoading && user?.role === "admin" && (
          <Link href="/admin" className="block text-sm hover:text-primary transition-colors">
            Admin
          </Link>
        )}

        <Link href="/cart" className="relative inline-flex items-center gap-2 text-sm hover:text-primary transition-colors">
          <ShoppingCart className="w-4 h-4" />
          Cart
          {totalItems > 0 && (
            <span className="bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center ml-1">
              {totalItems}
            </span>
          )}
        </Link>

        {isLoading ? (
          <div className="h-8 w-full rounded bg-neutral-100 animate-pulse" />
        ) : user ? (
          <Button
            onClick={() => logout()}
            size="sm"
            className="w-full flex items-center gap-2"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </Button>
        ) : (
          <Link href="/login" className="block">
            <Button size="sm" className="w-full flex items-center gap-2">
              <LogIn className="w-4 h-4" />
              Login
            </Button>
          </Link>
        )}
      </div>
    </nav>
  );
}