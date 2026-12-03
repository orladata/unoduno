"use client"

import { useCallback, useState } from "react"
import Link from "next/link"
import { SignedIn, SignedOut } from "@clerk/nextjs"
import { CartDrawer } from "@/components/store/cart-drawer"
import { useCart } from "@/hooks/use-cart"

const navLinks = [
  { label: "Produtos", href: "#produtos" },
  { label: "Benefícios", href: "#beneficios" },
]

export function StoreHeader() {
  const [isCartOpen, setIsCartOpen] = useState(false)
  const { totalUnits } = useCart()
  const closeCart = useCallback(() => setIsCartOpen(false), [])

  const cartLabel = `Abrir carrinho, ${totalUnits} ${totalUnits === 1 ? "item" : "itens"}`

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-[#00ff41]/10 bg-black/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-6 px-6 py-4">
          <a
            href="#inicio"
            className="rounded-sm text-lg font-black tracking-tighter text-white transition-colors hover:text-[#00ff41] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00ff41]"
          >
            unoduno
          </a>

          <nav className="hidden items-center gap-1 md:flex" aria-label="Navegação da loja">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="rounded-md px-3 py-2 text-sm font-medium text-slate-400 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00ff41]"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <SignedIn>
              <Link
                href="/dashboard"
                className="rounded-lg px-3 py-2 text-sm font-medium text-slate-400 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00ff41]"
              >
                Painel
              </Link>
            </SignedIn>
            <SignedOut>
              <Link
                href="/sign-in"
                className="rounded-lg px-3 py-2 text-sm font-medium text-slate-400 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00ff41]"
              >
                Entrar
              </Link>
            </SignedOut>

            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              aria-label={cartLabel}
              className="relative flex h-11 w-11 items-center justify-center rounded-lg border border-[#00ff41]/20 bg-[#00ff41]/10 text-white transition-colors hover:border-[#00ff41]/40 hover:text-[#00ff41] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00ff41]"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M6 6h15l-1.5 9h-12z" />
                <path d="M6 6 5 3H2" />
                <circle cx="9" cy="20" r="1.5" />
                <circle cx="18" cy="20" r="1.5" />
              </svg>
              {totalUnits > 0 && (
                <span
                  aria-hidden="true"
                  className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#00ff41] px-1 text-[11px] font-bold text-black"
                >
                  {totalUnits}
                </span>
              )}
            </button>
          </div>
        </div>

        <nav className="flex justify-center gap-1 border-t border-white/5 px-6 py-2 md:hidden" aria-label="Navegação da loja no celular">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="rounded-md px-3 py-2 text-sm font-medium text-slate-400 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00ff41]"
            >
              {link.label}
            </a>
          ))}
        </nav>
      </header>

      <CartDrawer isOpen={isCartOpen} onClose={closeCart} />
    </>
  )
}
