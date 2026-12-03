"use client"

import { useState } from "react"
import { PRODUCT_CATEGORIES, type Product, type ProductCategory } from "@/lib/products"
import { ProductCard } from "@/components/store/product-card"

const ALL_CATEGORIES = "Todos" as const
type CategoryFilter = typeof ALL_CATEGORIES | ProductCategory

const filters: readonly CategoryFilter[] = [ALL_CATEGORIES, ...PRODUCT_CATEGORIES]

interface ProductCatalogProps {
  readonly products: readonly Product[]
}

export function ProductCatalog({ products }: ProductCatalogProps) {
  const [activeFilter, setActiveFilter] = useState<CategoryFilter>(ALL_CATEGORIES)

  const visibleProducts =
    activeFilter === ALL_CATEGORIES ? products : products.filter((product) => product.category === activeFilter)

  return (
    <section id="produtos" aria-labelledby="catalog-title" className="scroll-mt-28 bg-black">
      <div className="mx-auto max-w-6xl px-6 py-20">
        <div className="mb-10 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="mb-3 text-[11px] font-bold uppercase tracking-[0.2em] text-[#00ff41]">Catálogo</p>
            <h2 id="catalog-title" className="text-balance text-3xl font-black tracking-tight text-white md:text-4xl">
              Escolha o seu equipamento
            </h2>
          </div>

          <div role="group" aria-label="Filtrar por categoria" className="flex flex-wrap gap-2">
            {filters.map((filter) => {
              const isActive = activeFilter === filter
              return (
                <button
                  key={filter}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => setActiveFilter(filter)}
                  className={`h-11 rounded-lg px-4 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00ff41] ${
                    isActive
                      ? "bg-[#00ff41] text-black"
                      : "border border-white/10 text-slate-400 hover:border-[#00ff41]/40 hover:text-white"
                  }`}
                >
                  {filter}
                </button>
              )
            })}
          </div>
        </div>

        <ul className="grid grid-cols-2 gap-4 md:grid-cols-3 md:gap-6">
          {visibleProducts.map((product) => (
            <li key={product.id}>
              <ProductCard product={product} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
