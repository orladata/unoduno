"use client"

import Image from "next/image"
import { useCart } from "@/hooks/use-cart"
import { CART_LIMITS, formatPrice, type Product } from "@/lib/products"

interface ProductCardProps {
  readonly product: Product
}

export function ProductCard({ product }: ProductCardProps) {
  const { addItem, quantityOf, totalUnits } = useCart()
  const quantity = quantityOf(product.id)
  const isLimitReached =
    quantity >= CART_LIMITS.maxUnitsPerProduct || totalUnits >= CART_LIMITS.maxUnitsPerOrder

  return (
    <article className="group flex h-full flex-col rounded-2xl border border-[#00ff41]/10 bg-white/[0.02] p-3 transition-colors duration-300 hover:border-[#00ff41]/30 md:p-4">
      <div className="relative aspect-square overflow-hidden rounded-xl bg-black">
        <Image
          src={product.image}
          alt={product.imageAlt}
          fill
          sizes="(min-width: 768px) 33vw, 50vw"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
      </div>

      <div className="flex flex-1 flex-col gap-2 px-1 pt-4">
        <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#00ff41]/80">{product.category}</p>
        <h3 className="text-base font-bold leading-snug text-white">{product.name}</h3>
        <p className="text-sm leading-relaxed text-slate-400">{product.description}</p>

        <div className="mt-auto flex items-center justify-between gap-3 pt-4">
          <p className="text-xl font-black tracking-tight text-white">{formatPrice(product.priceInCents)}</p>
          <button
            type="button"
            onClick={() => addItem(product.id)}
            disabled={isLimitReached}
            aria-label={`Adicionar ${product.name} ao carrinho`}
            className="h-11 rounded-lg bg-[#00ff41] px-4 text-sm font-bold text-black transition-colors hover:bg-[#00ff41]/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00ff41] focus-visible:ring-offset-2 focus-visible:ring-offset-black disabled:opacity-40"
          >
            {isLimitReached ? "Limite atingido" : "Adicionar"}
          </button>
        </div>

        {quantity > 0 && (
          <p className="text-xs text-slate-500" aria-live="polite">
            {quantity} no carrinho
          </p>
        )}
      </div>
    </article>
  )
}
