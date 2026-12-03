import type { ReactNode } from "react"

interface Benefit {
  readonly title: string
  readonly description: string
  readonly icon: ReactNode
}

const benefits: readonly Benefit[] = [
  {
    title: "Pagamento seguro",
    description: "O checkout é processado pela Stripe. Os dados do cartão não passam pelo nosso servidor.",
    icon: (
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    ),
  },
  {
    title: "Pix ou cartão",
    description: "Escolha a forma de pagamento na finalização da compra.",
    icon: (
      <>
        <rect x="2" y="5" width="20" height="14" rx="2" />
        <path d="M2 10h20" />
      </>
    ),
  },
  {
    title: "Compra sem cadastro",
    description: "Finalize o pedido direto, sem criar conta.",
    icon: <path d="M5 12h14M12 5l7 7-7 7" />,
  },
  {
    title: "Suporte direto",
    description: "Dúvidas sobre um produto? Fale com a equipe em oi@unoduno.com.",
    icon: (
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
    ),
  },
]

export function BenefitsStrip() {
  return (
    <section id="beneficios" aria-labelledby="benefits-title" className="scroll-mt-28 border-y border-[#00ff41]/10 bg-black">
      <h2 id="benefits-title" className="sr-only">
        Por que comprar na loja Unoduno
      </h2>
      <ul className="mx-auto grid max-w-6xl grid-cols-1 gap-8 px-6 py-14 sm:grid-cols-2 lg:grid-cols-4">
        {benefits.map((benefit) => (
          <li key={benefit.title} className="flex flex-col gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-lg border border-[#00ff41]/20 bg-[#00ff41]/10 text-[#00ff41]">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                {benefit.icon}
              </svg>
            </span>
            <h3 className="text-base font-bold text-white">{benefit.title}</h3>
            <p className="text-sm leading-relaxed text-slate-400">{benefit.description}</p>
          </li>
        ))}
      </ul>
    </section>
  )
}
