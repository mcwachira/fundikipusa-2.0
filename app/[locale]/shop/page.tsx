
import type { Metadata } from "next"
import { getTranslations } from "next-intl/server"
import { ShopClient } from "@/components/shop/shop-client"
import { getShopData } from "@/lib/shop-data.server"
import { routing } from "@/i18n/routing"

type Props = {
  params: Promise<{ locale: (typeof routing.locales)[number] }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: "shop" })

  return {
    title: t("metadata.title"),
    description: t("metadata.description"),
    openGraph: {
      title: `${t("metadata.title")} | Fundi Kipusa`,
      description: t("metadata.description"),
    },
  }
}

export default async function ShopPage({ params }: Props) {
  const { locale } = await params
  const { categories, products } = await getShopData(locale)

  return (
      <ShopClient
          categories={categories}
          products={products}
      />
  )
}
