
import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { Container } from "@/components/site/container"
import { ProductGallery } from "@/components/shop/product-gallery"
import { ProductDetailsClient } from "@/components/shop/product-details-client"
import { getShopProduct } from "@/lib/shop-data.server"
import { getTranslations } from "next-intl/server"
import { routing } from "@/i18n/routing"

type Props = {
  params: Promise<{
    slug: string
    locale: (typeof routing.locales)[number]
  }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug, locale } = await params
  const product = await getShopProduct(slug, locale)
  const t = await getTranslations({ locale, namespace: "shop" })

  if (!product) {
    return {
      title: t("productNotFound"),
      robots: { index: false },
    }
  }

  return {
    title: product.name,
    description: product.description.slice(0, 155),
    openGraph: {
      title: product.name,
      description: product.description.slice(0, 155),
      images: product.image ? [product.image] : undefined,
    },
  }
}

export default async function ProductPage({ params }: Props) {
  const { slug, locale } = await params
  const product = await getShopProduct(slug, locale)

  if (!product) notFound()

  return (
      <Container className="grid gap-12 py-16 md:grid-cols-2">
        <ProductGallery images={product.images} productName={product.name} />

        <ProductDetailsClient product={product} />
      </Container>
  )
}
