"use client"

import { useEffect, useRef, useState } from "react"
import Image from "next/image"
import { AnimatePresence, motion } from "framer-motion"
import { CART_LIMITS, formatPrice } from "@/lib/products"
import { useCart } from "@/hooks/use-cart"

interface CartDrawerProps {
  readonly isOpen: boolean
  readonly onClose: () => void
}

interface CheckoutAttempt {
  readonly signature: string
  readonly idempotencyKey: string
}

export function CartDrawer({ isOpen, onClose }: CartDrawerProps) {
  const { items, lines, totalUnits, subtotalInCents, setQuantity, removeItem } = useCart()
  const [isRedirecting, setIsRedirecting] = useState(false)
  const [checkoutError, setCheckoutError] = useState<string | null>(null)
  const checkoutAttempt = useRef<CheckoutAttempt | null>(null)
  const closeButtonRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (isOpen) closeButtonRef.current?.focus()
  }, [isOpen])

  useEffect(() => {
    if (!isOpen) return
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onClose()
    }
    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [isOpen, onClose])

  const isEmpty = lines.length === 0
  const isOrderLimitReached = totalUnits >= CART_LIMITS.maxUnitsPerOrder

  async function handleCheckout() {
    const signature = JSON.stringify(items)
    // Reutiliza a mesma chave enquanto o carrinho não muda, para que um reenvio
    // não crie uma segunda sessão de pagamento para o mesmo pedido.
    const attempt: CheckoutAttempt =
      checkoutAttempt.current?.signature === signature
        ? checkoutAttempt.current
        : { signature, idempotencyKey: crypto.randomUUID() }
    checkoutAttempt.current = attempt

    setIsRedirecting(true)
    setCheckoutError(null)

    try {
      const response = await fetch("/api/store/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items, idempotencyKey: attempt.idempotencyKey }),
      })
      const data: { url?: string; error?: string } = await response.json().catch(() => ({}))

      if (!response.ok || !data.url) {
        setCheckoutError(data.error ?? "Não foi possível iniciar o pagamento.")
        setIsRedirecting(false)
        return
      }

      window.location.href = data.url
    } catch {
      setCheckoutError("Não foi possível conectar. Tente novamente.")
      setIsRedirecting(false)
    }
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div key="cart-overlay" className="fixed inset-0 z-50 flex justify-end">
          <motion.button
            type="button"
            aria-label="Fechar carrinho"
            onClick={onClose}
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          />

          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-labelledby="cart-title"
            className="relative flex h-full w-full max-w-md flex-col border-l border-[#00ff41]/15 bg-black"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 320, damping: 34 }}
          >
            <header className="flex items-center justify-between border-b border-white/10 px-6 py-5">
              <h2 id="cart-title" className="text-lg font-bold tracking-tight text-white">
                Carrinho ({totalUnits})
              </h2>
              <button
                ref={closeButtonRef}
                type="button"
                onClick={onClose}
                className="rounded-lg px-3 py-2 text-sm font-medium text-slate-400 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00ff41]"
              >
                Fechar
              </button>
            </header>

            <div className="flex-1 overflow-y-auto px-6 py-6">
              {isEmpty ? (
                <p className="text-sm leading-relaxed text-slate-400">Seu carrinho está vazio. Escolha um equipamento para começar.</p>
              ) : (
                <ul className="flex flex-col gap-5">
                  {lines.map(({ product, quantity }) => {
                    const canIncrement = quantity < CART_LIMITS.maxUnitsPerProduct && !isOrderLimitReached
                    return (
                      <li key={product.id} className="flex gap-4">
                        <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-lg bg-white/[0.03]">
                          <Image src={product.image} alt="" fill sizes="80px" className="object-cover" />
                        </div>
                        <div className="flex min-w-0 flex-1 flex-col gap-1">
                          <p className="text-sm font-bold leading-snug text-white">{product.name}</p>
                          <p className="text-sm text-slate-400">{formatPrice(product.priceInCents)}</p>
                          <div className="mt-2 flex items-center gap-3">
                            <button
                              type="button"
                              aria-label={`Diminuir quantidade de ${product.name}`}
                              onClick={() => setQuantity(product.id, quantity - 1)}
                              className="flex h-9 w-9 items-center justify-center rounded-md border border-white/10 text-white transition-colors hover:border-[#00ff41]/40 hover:text-[#00ff41] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00ff41]"
                            >
                              −
                            </button>
                            <span className="w-6 text-center text-sm font-semibold text-white" aria-live="polite">
                              {quantity}
                            </span>
                            <button
                              type="button"
                              aria-label={`Aumentar quantidade de ${product.name}`}
                              disabled={!canIncrement}
                              onClick={() => setQuantity(product.id, quantity + 1)}
                              className="flex h-9 w-9 items-center justify-center rounded-md border border-white/10 text-white transition-colors hover:border-[#00ff41]/40 hover:text-[#00ff41] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00ff41] disabled:opacity-40"
                            >
                              +
                            </button>
                            <button
                              type="button"
                              onClick={() => removeItem(product.id)}
                              className="ml-auto text-xs font-medium text-slate-400 underline-offset-4 transition-colors hover:text-white hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00ff41]"
                            >
                              Remover
                            </button>
                          </div>
                        </div>
                      </li>
                    )
                  })}
                </ul>
              )}
            </div>

            <footer className="flex flex-col gap-4 border-t border-white/10 px-6 py-5">
              {isOrderLimitReached && (
                <p className="text-xs text-slate-500">Limite de {CART_LIMITS.maxUnitsPerOrder} unidades por pedido.</p>
              )}
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-400">Subtotal</span>
                <span className="text-lg font-black tracking-tight text-white">{formatPrice(subtotalInCents)}</span>
              </div>
              <p className="text-xs leading-relaxed text-slate-500">O total final é confirmado na página de pagamento.</p>
              {checkoutError && (
                <p role="alert" className="text-sm text-red-400">
                  {checkoutError}
                </p>
              )}
              <button
                type="button"
                onClick={handleCheckout}
                disabled={isEmpty || isRedirecting}
                className="flex h-12 items-center justify-center rounded-lg bg-[#00ff41] text-sm font-bold text-black transition-all duration-300 hover:bg-[#00ff41]/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00ff41] focus-visible:ring-offset-2 focus-visible:ring-offset-black disabled:cursor-not-allowed disabled:opacity-40"
              >
                {isRedirecting ? "Redirecionando para o pagamento…" : "Finalizar compra"}
              </button>
            </footer>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
