export const PRODUCT_CATEGORIES = ["Iluminação", "Áudio", "Suportes", "Periféricos"] as const

export type ProductCategory = (typeof PRODUCT_CATEGORIES)[number]

export interface Product {
  readonly id: string
  readonly name: string
  readonly description: string
  readonly category: ProductCategory
  readonly priceInCents: number
  readonly image: string
  readonly imageAlt: string
}

export const CART_LIMITS = {
  maxUnitsPerProduct: 10,
  maxUnitsPerOrder: 20,
} as const

// Fonte única do catálogo. A vitrine lê daqui e o checkout recalcula os valores
// no servidor a partir dos IDs, então o cliente nunca envia preços.
export const PRODUCTS: readonly Product[] = [
  {
    id: "ring-light-18",
    name: "Ring Light LED 18 polegadas",
    description: "Luz contínua com brilho e temperatura de cor ajustáveis, para vídeos, lives e fotos de produto.",
    category: "Iluminação",
    priceInCents: 18990,
    image: "/store/ring-light.png",
    imageAlt: "Ring light LED de 18 polegadas com tripé sobre fundo preto",
  },
  {
    id: "softbox-kit-2",
    name: "Kit Softbox com 2 Luzes",
    description: "Dupla iluminação difusa com tripés ajustáveis para uma luz suave e uniforme no rosto.",
    category: "Iluminação",
    priceInCents: 32990,
    image: "/store/softbox-kit.png",
    imageAlt: "Kit com dois softboxes e tripés sobre fundo preto",
  },
  {
    id: "microfone-lapela",
    name: "Microfone de Lapela Sem Fio",
    description: "Captação nítida da voz com transmissor e receptor compactos, sem cabos aparentes.",
    category: "Áudio",
    priceInCents: 24990,
    image: "/store/microfone-lapela.png",
    imageAlt: "Microfone de lapela sem fio com transmissor compacto",
  },
  {
    id: "tripe-flexivel",
    name: "Tripé Flexível para Celular",
    description: "Pernas flexíveis que se prendem a mesas, grades e objetos para gravar de qualquer ângulo.",
    category: "Suportes",
    priceInCents: 8990,
    image: "/store/tripe-celular.png",
    imageAlt: "Tripé flexível segurando um smartphone",
  },
  {
    id: "braco-articulado",
    name: "Braço Articulado para Câmera",
    description: "Haste articulada com fixação em mesa para posicionar câmera, celular ou luz sem sair do lugar.",
    category: "Suportes",
    priceInCents: 12990,
    image: "/store/braco-camera.png",
    imageAlt: "Braço articulado com câmera compacta",
  },
  {
    id: "teclado-compacto",
    name: "Teclado Mecânico Compacto",
    description: "Layout 75% de estrutura compacta, ideal para escrever roteiros e editar sem ocupar a mesa toda.",
    category: "Periféricos",
    priceInCents: 39990,
    image: "/store/teclado-compacto.png",
    imageAlt: "Teclado mecânico compacto preto",
  },
]

const productsById = new Map(PRODUCTS.map((product) => [product.id, product] as const))

export function getProductById(id: string): Product | undefined {
  return productsById.get(id)
}

const brlFormatter = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" })

export function formatPrice(priceInCents: number): string {
  return brlFormatter.format(priceInCents / 100)
}
