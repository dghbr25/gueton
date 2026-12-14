import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { StorefrontVersionSwitcher } from "@/components/StorefrontVersionSwitcher";
import type { V2Config } from "@/lib/contracts/experiences";
import { getExperience } from "@/lib/experiences";
import { formatPrice, products } from "@/lib/products";

const launches = products.slice(0, 4);

function V2Content({ config }: { config: V2Config }) {
  return (
    <main>
      <section className="border-y border-[#cdbdaf]/30 bg-white px-4 py-8 sm:px-8 lg:py-10" aria-label="Compre por ocasião">
        <div className="mx-auto max-w-6xl">
          <div className="mb-6 flex items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[.24em] text-[var(--gold)]">{config.intro.eyebrow}</p>
              <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">{config.intro.title}</h1>
            </div>
            <Link href="/catalogo" className="hidden text-sm font-bold text-[var(--brown-soft)] underline underline-offset-4 sm:block">Ver tudo</Link>
          </div>
          <div className="flex gap-5 overflow-x-auto pb-3 sm:justify-between sm:gap-4">
            {config.intents.map((intent, index) => (
              <Link
                key={`${intent.name}-${index}`}
                href={`/catalogo?categoria=${encodeURIComponent(intent.query)}`}
                className="group min-w-[92px] text-center sm:min-w-0"
              >
                <div className="relative mx-auto flex h-20 w-20 items-center justify-center overflow-hidden rounded-full border-4 border-white bg-[#f0e9e1] text-2xl font-bold text-[var(--brown-soft)] shadow-[0_3px_12px_rgba(63,43,32,.18)] transition group-hover:-translate-y-1 group-hover:shadow-lg sm:h-24 sm:w-24">
                  {intent.image ? <Image src={intent.image} alt="" fill sizes="96px" className="object-cover" /> : <span aria-hidden="true">{intent.name.charAt(0)}</span>}
                </div>
                <span className="mt-3 block max-w-[110px] text-sm font-bold leading-tight">{intent.name}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {config.banner.image && (
        <section className="mx-auto max-w-6xl px-4 py-8 sm:px-8 lg:py-12">
          <Link href={config.banner.href} className="group relative block overflow-hidden rounded-2xl bg-[#eee8e2]">
            <Image
              src={config.banner.image}
              alt={config.banner.alt}
              width={1624}
              height={500}
              sizes="(max-width: 1280px) 100vw, 1152px"
              className="h-auto min-h-[220px] w-full object-cover transition duration-500 group-hover:scale-[1.015] sm:min-h-0"
              priority
            />
            <span className="absolute bottom-5 left-5 rounded-md bg-[var(--brown)] px-5 py-3 text-sm font-bold text-white shadow-lg sm:bottom-8 sm:left-8">{config.banner.cta}</span>
          </Link>
        </section>
      )}

      <section className="bg-white px-4 py-10 sm:px-8 lg:py-14" aria-labelledby="launches-title">
        <div className="mx-auto max-w-6xl">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[.24em] text-[var(--gold)]">{config.launches.eyebrow}</p>
              <h2 id="launches-title" className="mt-2 text-3xl font-bold">{config.launches.title}</h2>
            </div>
            <Link href="/catalogo?ordem=recentes" className="text-sm font-bold text-[var(--brown-soft)] underline underline-offset-4">Ver todos</Link>
          </div>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {launches.map((product) => (
              <article key={product.slug} className="group">
                <Link href={`/produto/${product.slug}`} className="block">
                  <div className="relative aspect-square overflow-hidden rounded-xl bg-[#f0e9e1]">
                    <Image src={product.image || "/1.svg"} alt={product.name} fill sizes="(max-width: 640px) 90vw, (max-width: 1024px) 45vw, 25vw" className="object-cover transition duration-500 group-hover:scale-105" />
                    {product.badge && <span className="absolute left-3 top-3 rounded bg-[#cdbdaf] px-2 py-1 text-xs font-bold text-white">{product.badge}</span>}
                  </div>
                  <h3 className="mt-4 min-h-12 text-center text-base font-medium leading-tight">{product.name}</h3>
                  <div className="mt-2 flex justify-center gap-1 text-xs text-[#d7d4d1]" aria-label="Avaliação demonstrativa">★★★★★ <span>({product.reviewCount})</span></div>
                  <p className="mt-3 text-center text-xl font-bold text-[#b8a294]">{formatPrice(product.price)}</p>
                  <p className="mt-1 text-center text-xs text-[var(--brown-soft)]">até 3x sem juros</p>
                </Link>
                <Link href={`/produto/${product.slug}`} className="mt-5 block rounded-md bg-[#c7b3a5] px-4 py-3 text-center text-sm font-bold text-white transition hover:bg-[var(--brown)]">Mais detalhes</Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      {config.promos.length > 0 && (
        <section className="mx-auto max-w-6xl px-4 py-10 sm:px-8 lg:py-14">
          <div className="grid gap-5 sm:grid-cols-2">
            {config.promos.map((promo, index) => (
              <Link key={`${promo.title}-${index}`} href={promo.href} className="group relative h-52 overflow-hidden rounded-2xl bg-[var(--brown-soft)]">
                {promo.image && <Image src={promo.image} alt={promo.alt} width={1624} height={300} sizes="(max-width: 640px) 100vw, 50vw" className="h-52 w-full object-cover transition duration-500 group-hover:scale-105" />}
                <span className="absolute inset-x-5 bottom-5 text-xl font-bold text-white drop-shadow-lg">{promo.title}</span>
              </Link>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}

async function V2Experience() {
  const { enabled, config } = await getExperience("v2");
  if (!enabled) notFound();
  return <V2Content config={config} />;
}

export default function HomeV2() {
  return (
    <div className="bg-[#fbfaf8]">
      <StorefrontVersionSwitcher activeVersion="v2" />
      <Header classic showHero={false} />
      <Suspense fallback={<div className="min-h-[60vh]" aria-busy="true" />}>
        <V2Experience />
      </Suspense>
      <Footer classic />
    </div>
  );
}
