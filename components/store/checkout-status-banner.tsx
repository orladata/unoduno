"use client"

import { useEffect } from "react"
import { useCart } from "@/hooks/use-cart"

interface CheckoutStatusBannerProps {
  readonly status: "success" | "cancelled"
}

export function CheckoutStatusBanner({ status }: CheckoutStatusBannerProps) {
  const { clearCart } = useCart()
  const isSuccess = status === "success"

  useEffect(() => {
    if (isSuccess) clearCart()
  }, [isSuccess, clearCart])

  return (
    <div
      role="status"
      className={`px-6 py-3 text-center text-sm font-medium ${
        isSuccess ? "bg-[#00ff41]/10 text-[#00ff41]" : "bg-white/5 text-slate-300"
      }`}
    >
      {isSuccess ? "Obrigado pelo seu pedido." : "Pagamento não concluído. Você pode voltar à loja e tentar novamente."}
    </div>
  )
}
