import { AnnouncementBar } from "@/components/store/announcement-bar"
import { BenefitsStrip } from "@/components/store/benefits-strip"
import { CheckoutStatusBanner } from "@/components/store/checkout-status-banner"
import { ProductCatalog } from "@/components/store/product-catalog"
import { StoreHeader } from "@/components/store/store-header"
import { StoreHero } from "@/components/store/store-hero"
import { Footer } from "@/components/footer"
import { PRODUCTS } from "@/lib/products"

interface HomeProps {
  readonly searchParams: Promise<{ checkout?: string }>
}

export default async function Home({ searchParams }: HomeProps) {
  const { checkout } = await searchParams
  const checkoutStatus = checkout === "success" || checkout === "cancelled" ? checkout : null

  return (
    <main className="min-h-screen bg-black text-white">
      <AnnouncementBar />
      <StoreHeader />
      {checkoutStatus && <CheckoutStatusBanner status={checkoutStatus} />}
      <StoreHero />
      <BenefitsStrip />
      <ProductCatalog products={PRODUCTS} />
      <Footer />
    </main>
  )
}
