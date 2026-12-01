import type { Metadata } from "next";
import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { Container } from "@/components/site/container";
import { PageHero } from "@/components/site/page-hero";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("gallery.metadata");
  return { title: t("title"), description: t("description") };
}

const groups = [
  { key: "community", images: ["community", "children", "women"] },
  { key: "agriculture", images: ["farmer", "ipot", "greenhouse", "harvest"] },
  { key: "engineering", images: ["engineering", "solar", "tuktuk", "construction"] },
  { key: "recreation", images: ["gym"] },
] as const;

const images: Record<string, string> = {
  community: "/images/pages/fundikipusa-community-1.jpg",
  children: "/images/pages/children.jpg",
  women: "/images/pages/fundi-kipusa-women-4.jpg",
  farmer: "/images/pages/farmer-ipot.jpg",
  ipot: "/images/pages/iport-vegies-2.jpg",
  greenhouse: "/images/farm/greenhouse2.jpg",
  harvest: "/images/pages/veg4.jpg",
  engineering: "/images/pages/engineering.jpg",
  solar: "/images/garage/Solar tuktuk 5.jpg",
  tuktuk: "/images/garage/Heino TukTuk 2.jpg",
  construction: "/images/pages/creative_house.jpg",
  gym: "/images/gym/gym-1.jpg",
};

export default async function GalleryPage() {
  const t = await getTranslations("gallery");

  return (
    <>
      <PageHero title={t("title")} subtitle={t("description")} />
      <Container className="py-12 sm:py-16">
        <p className="mb-10 text-sm font-semibold uppercase tracking-wider text-primary">{t("eyebrow")}</p>
        <div className="space-y-14">
          {groups.map((group) => (
            <section key={group.key}>
              <h2 className="mb-5 text-2xl font-bold">{t(`groups.${group.key}`)}</h2>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {group.images.map((id) => (
                  <figure key={id} className="overflow-hidden rounded-2xl border border-border bg-card">
                    <div className="relative aspect-[4/3]">
                      <Image
                        src={images[id]}
                        alt={t(`imageAlt.${id}`)}
                        fill
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        className="object-cover transition duration-300 hover:scale-[1.02]"
                      />
                    </div>
                    <figcaption className="p-4 text-sm leading-6 text-muted-foreground">{t(`imageAlt.${id}`)}</figcaption>
                  </figure>
                ))}
              </div>
            </section>
          ))}
        </div>

        <section className="mt-16">
          <h2 className="text-2xl font-bold">{t("videoTitle")}</h2>
          <p className="mt-2 max-w-2xl leading-7 text-muted-foreground">{t("videoDescription")}</p>
          <video
            className="mt-5 aspect-video w-full rounded-2xl bg-black object-contain"
            controls
            playsInline
            preload="none"
            poster="/images/gym/gym-2.jpg"
            aria-label={t("videoTitle")}
          >
            <source src="/images/gym/gym.mp4" type="video/mp4" />
            {t("videoFallback")}
          </video>
        </section>
      </Container>
    </>
  );
}
