"use client"

import { useCallback, useMemo } from "react"
import useSWR from "swr"
import { CART_LIMITS, getProductById, type Product } from "@/lib/products"

export interface CartItem {
  readonly productId: string
  readonly quantity: number
}

export interface CartLine {
  readonly product: Product
  readonly quantity: number
}

const CART_KEY = "store-cart"

function withQuantity(
  items: readonly CartItem[],
  productId: string,
  nextQuantity: (current: number) => number
): CartItem[] {
  const currentQuantity = items.find((item) => item.productId === productId)?.quantity ?? 0
  const unitsInOtherProducts = items.reduce(
    (sum, item) => (item.productId === productId ? sum : sum + item.quantity),
    0
  )
  const allowed = Math.max(
    0,
    Math.min(
      Math.trunc(nextQuantity(currentQuantity)),
      CART_LIMITS.maxUnitsPerProduct,
      CART_LIMITS.maxUnitsPerOrder - unitsInOtherProducts
    )
  )

  if (allowed === 0) return items.filter((item) => item.productId !== productId)
  if (currentQuantity === 0) return [...items, { productId, quantity: allowed }]
  return items.map((item) => (item.productId === productId ? { productId, quantity: allowed } : item))
}

export function useCart() {
  const { data: items, mutate } = useSWR<CartItem[]>(CART_KEY, null, { fallbackData: [] })

  const lines = useMemo<CartLine[]>(
    () =>
      (items ?? []).flatMap((item) => {
        const product = getProductById(item.productId)
        return product ? [{ product, quantity: item.quantity }] : []
      }),
    [items]
  )

  const totalUnits = lines.reduce((sum, line) => sum + line.quantity, 0)
  const subtotalInCents = lines.reduce((sum, line) => sum + line.product.priceInCents * line.quantity, 0)

  const quantityOf = useCallback(
    (productId: string) => items?.find((item) => item.productId === productId)?.quantity ?? 0,
    [items]
  )

  const addItem = useCallback(
    (productId: string) =>
      mutate((current = []) => withQuantity(current, productId, (quantity) => quantity + 1), {
        revalidate: false,
      }),
    [mutate]
  )

  const setQuantity = useCallback(
    (productId: string, quantity: number) =>
      mutate((current = []) => withQuantity(current, productId, () => quantity), { revalidate: false }),
    [mutate]
  )

  const removeItem = useCallback((productId: string) => setQuantity(productId, 0), [setQuantity])

  const clearCart = useCallback(() => mutate([], { revalidate: false }), [mutate])

  return {
    items: items ?? [],
    lines,
    totalUnits,
    subtotalInCents,
    quantityOf,
    addItem,
    setQuantity,
    removeItem,
    clearCart,
  }
}
