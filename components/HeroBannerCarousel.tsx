"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import type { StoreCampaign } from "@/lib/storefront-mode";

type HeroBanner = {
  src: string;
  alt: string;
  aspectRatio: string;
  href?: string;
};

const banners: HeroBanner[] = [
  {
    src: "/gueton/marketing/gueton-banner-natal.png",
    alt: "Neste Natal, presentes personalizados que contam histórias: canecas, papelaria e lembranças Gueton",
    aspectRatio: "3 / 2",
    href: "/catalogo",
  },
  {
    src: "/gueton/marketing/gueton-banner-black-friday.png",
    alt: "Black Friday Gueton: até 50% de desconto em presentes personalizados",
    aspectRatio: "3 / 2",
    href: "/catalogo",
  },
  {
    src: "/gueton/marketing/gueton-banner-dia-dos-pais.png",
    alt: "Dia dos Pais Gueton: presentes personalizados para o melhor pai do mundo",
    aspectRatio: "3 / 2",
    href: "/catalogo",
  },
  {
    src: "/gueton/marketing/gueton-banner-dia-das-maes.png",
    alt: "Dia das Mães Gueton: presentes personalizados feitos com amor",
    aspectRatio: "3 / 2",
    href: "/catalogo",
  },
  {
    src: "/gueton/marketing/gueton-banner-pascoa.png",
    alt: "Páscoa Gueton: presentes personalizados para criar boas memórias",
    aspectRatio: "3 / 2",
    href: "/catalogo",
  },
  {
    src: "/gueton/marketing/gueton-banner-desktop-wide.png",
    alt: "Produtos personalizados com carinho em cada detalhe",
    aspectRatio: "2 / 1",
  },
  {
    src: "/gueton/marketing/gueton-banner-desktop-strip.png",
    alt: "Papelaria artesanal e presentes personalizados Gueton",
    aspectRatio: "2 / 1",
  },
  {
    src: "/gueton/marketing/gueton-banner-campanha-01.png",
    alt: "Campanha de produtos artesanais Gueton",
    aspectRatio: "2 / 1",
  },
  {
    src: "/gueton/marketing/gueton-banner-campanha-02.png",
    alt: "Presentes personalizados produzidos pela Gueton",
    aspectRatio: "2 / 1",
  },
  {
    src: "/gueton/marketing/gueton-banner-campanha-03.png",
    alt: "Conheça os produtos personalizados Gueton",
    aspectRatio: "2 / 1",
  },
];

const campaignBannerIndexes: Record<StoreCampaign, number> = {
  natal: 0,
  "black-friday": 1,
  "dia-dos-pais": 2,
  "dia-das-maes": 3,
  pascoa: 4,
};

export function HeroBannerCarousel({ campaign }: { campaign: StoreCampaign }) {
  const [active, setActive] = useState(campaignBannerIndexes[campaign]);
  const current = banners[active];

  const bannerImage = (
    <Image
      src={current.src}
      alt={current.alt}
      fill
      loading="eager"
      sizes="(max-width: 1280px) 100vw, 1152px"
      className="object-cover"
    />
  );

  function move(direction: 1 | -1) {
    setActive((index) => (index + direction + banners.length) % banners.length);
  }

  return (
    <section aria-label="Banners promocionais da Gueton" aria-roledescription="carrossel">
      <div className="mt-0 overflow-hidden border-b border-[var(--brown)]/15 bg-[var(--store-surface-raised)]">
        <div className="mx-auto max-w-6xl px-4 py-3 sm:px-8">
          <div className="overflow-hidden rounded-[1.8rem] border border-[var(--store-border)] bg-white/40">
            <div className="relative" style={{ aspectRatio: current.aspectRatio }} aria-live="polite">
              {current.href ? (
                <Link href={current.href} aria-label="Personalizar agora" className="absolute inset-0">
                  {bannerImage}
                </Link>
              ) : (
                bannerImage
              )}
              <button
                type="button"
                onClick={() => move(-1)}
                className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-white/90 px-3 py-2 text-2xl leading-none text-[var(--brown)] shadow transition hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--gold)]"
                aria-label="Banner anterior"
              >
                ‹
              </button>
              <button
                type="button"
                onClick={() => move(1)}
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-white/90 px-3 py-2 text-2xl leading-none text-[var(--brown)] shadow transition hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--gold)]"
                aria-label="Próximo banner"
              >
                ›
              </button>
            </div>
          </div>
          <div className="mt-3 flex justify-center gap-2" aria-label="Selecionar banner">
            {banners.map((banner, index) => (
              <button
                key={banner.src}
                type="button"
                onClick={() => setActive(index)}
                className={`h-2.5 rounded-full transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--gold)] ${index === active ? "w-8 bg-[var(--brown)]" : "w-2.5 bg-[var(--brown)]/35"}`}
                aria-label={`Mostrar banner ${index + 1} de ${banners.length}`}
                aria-current={index === active}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
