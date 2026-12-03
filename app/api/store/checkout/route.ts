import { NextRequest, NextResponse } from "next/server"
import Stripe from "stripe"
import { z } from "zod"
import { CART_LIMITS, getProductById, type Product } from "@/lib/products"

const checkoutSchema = z.object({
  items: z
    .array(
      z.object({
        productId: z.string().min(1).max(64),
        quantity: z.number().int().min(1).max(CART_LIMITS.maxUnitsPerProduct),
      })
    )
    .min(1)
    .max(50),
  idempotencyKey: z.string().uuid().optional(),
})

interface CheckoutLine {
  readonly product: Product
  readonly quantity: number
}

// Agrega quantidades repetidas do mesmo produto antes de aplicar os limites.
function resolveCheckoutLines(items: z.infer<typeof checkoutSchema>["items"]): CheckoutLine[] | string {
  const quantities = new Map<string, number>()
  for (const item of items) {
    quantities.set(item.productId, (quantities.get(item.productId) ?? 0) + item.quantity)
  }

  const lines: CheckoutLine[] = []
  let totalUnits = 0

  for (const [productId, quantity] of quantities) {
    const product = getProductById(productId)
    if (!product) return "Um dos produtos do carrinho não está disponível."
    if (quantity > CART_LIMITS.maxUnitsPerProduct) {
      return `Limite de ${CART_LIMITS.maxUnitsPerProduct} unidades por produto.`
    }
    totalUnits += quantity
    lines.push({ product, quantity })
  }

  if (totalUnits > CART_LIMITS.maxUnitsPerOrder) {
    return `Limite de ${CART_LIMITS.maxUnitsPerOrder} unidades por pedido.`
  }

  return lines
}

function getStripe() {
  if (!process.env.STRIPE_SECRET_KEY) {
    throw new Error("STRIPE_SECRET_KEY não está configurada")
  }
  return new Stripe(process.env.STRIPE_SECRET_KEY)
}

export async function POST(req: NextRequest) {
  let body: unknown
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: "Requisição inválida." }, { status: 400 })
  }

  const parsed = checkoutSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: "Carrinho inválido." }, { status: 400 })
  }

  const linesOrError = resolveCheckoutLines(parsed.data.items)
  if (typeof linesOrError === "string") {
    return NextResponse.json({ error: linesOrError }, { status: 400 })
  }

  const origin = process.env.NEXT_PUBLIC_SITE_URL || req.nextUrl.origin

  try {
    const session = await getStripe().checkout.sessions.create(
      {
        mode: "payment",
        payment_method_types: ["card", "pix"],
        payment_method_options: {
          pix: { expires_after_seconds: 3600 },
        },
        line_items: linesOrError.map(({ product, quantity }) => ({
          quantity,
          price_data: {
            currency: "brl",
            unit_amount: product.priceInCents,
            product_data: {
              name: product.name,
              description: product.description,
            },
          },
        })),
        success_url: `${origin}/?checkout=success`,
        cancel_url: `${origin}/?checkout=cancelled`,
        metadata: {
          kind: "store_order",
          items: JSON.stringify(linesOrError.map(({ product, quantity }) => ({ id: product.id, quantity }))),
        },
      },
      parsed.data.idempotencyKey ? { idempotencyKey: `store-${parsed.data.idempotencyKey}` } : undefined
    )

    if (!session.url) {
      return NextResponse.json({ error: "Não foi possível iniciar o pagamento." }, { status: 500 })
    }

    return NextResponse.json({ url: session.url })
  } catch (err: unknown) {
    console.error("Store checkout error:", err)
    return NextResponse.json({ error: "Não foi possível iniciar o pagamento." }, { status: 500 })
  }
}
