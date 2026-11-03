import Image from "next/image";
import Link from "next/link";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { formatPrice, products } from "@/lib/products";

const intentCategories = [
  { name: "Para ela", query: "Presentes", image: "/gueton/marketing/gueton-banner-desktop-wide.png" },
  { name: "Para mães e avós", query: "Presentes", image: "/gueton/marketing/gueton-banner-mobile-card.png" },
  { name: "Para ele", query: "Canecas e Garrafas", image: "/gueton/marketing/gueton-banner-campanha-01.png" },
  { name: "Para pais e avós", query: "Presentes", image: "/gueton/marketing/gueton-banner-campanha-02.png" },
  { name: "Para crianças", query: "Kits", image: "/gueton/marketing/gueton-banner-campanha-03.png" },
  { name: "Para casais", query: "Presentes", image: "/gueton/marketing/gueton-banner-desktop-hero.png" },
];

const launches = products.slice(0, 4);

function VersionSwitcher() {
  return (
    <div className="border-b border-[var(--brown)]/10 bg-white px-4 py-2 text-center text-xs">
      <span className="text-[var(--brown-soft)]">Escolha a experiência:</span>{" "}
      <Link href="/" className="font-bold underline underline-offset-4">V1 atual</Link>
      <span className="mx-2 text-[var(--brown)]/30">|</span>
      <span className="font-bold text-[var(--gold)]">V2 editorial</span>
    </div>
  );
}

export default function HomeV2() {
  return (
    <div className="bg-[#fbfaf8]">
      <VersionSwitcher />
      <Header showHero={false} />
      <main>
        <section className="border-y border-[#cdbdaf]/30 bg-white px-4 py-8 sm:px-8 lg:py-10" aria-label="Compre por ocasião">
          <div className="mx-auto max-w-6xl">
            <div className="mb-6 flex items-end justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-[.24em] text-[var(--gold)]">Encontre pelo sentimento</p>
                <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">Presentes para cada história</h1>
              </div>
              <Link href="/catalogo" className="hidden text-sm font-bold text-[var(--brown-soft)] underline underline-offset-4 sm:block">Ver tudo</Link>
            </div>
            <div className="flex gap-5 overflow-x-auto pb-3 sm:justify-between sm:gap-4">
              {intentCategories.map((category) => (
                <Link
                  key={category.name}
                  href={`/catalogo?categoria=${encodeURIComponent(category.query)}`}
                  className="group min-w-[92px] text-center sm:min-w-0"
                >
                  <div className="relative mx-auto h-20 w-20 overflow-hidden rounded-full border-4 border-white shadow-[0_3px_12px_rgba(63,43,32,.18)] transition group-hover:-translate-y-1 group-hover:shadow-lg sm:h-24 sm:w-24">
                    <Image src={category.image} alt="" fill sizes="96px" className="object-cover" />
                  </div>
                  <span className="mt-3 block max-w-[110px] text-sm font-bold leading-tight">{category.name}</span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 py-8 sm:px-8 lg:py-12">
          <Link href="/catalogo?categoria=Presentes" className="group relative block overflow-hidden rounded-2xl bg-[#eee8e2]">
            <Image
              src="/gueton/marketing/gueton-banner-campanha-01.png"
              alt="Coleção Gueton para celebrar histórias a dois"
              width={1624}
              height={500}
              sizes="(max-width: 1280px) 100vw, 1152px"
              className="h-auto min-h-[220px] w-full object-cover transition duration-500 group-hover:scale-[1.015] sm:min-h-0"
              priority
            />
            <span className="absolute bottom-5 left-5 rounded-md bg-[var(--brown)] px-5 py-3 text-sm font-bold text-white shadow-lg sm:bottom-8 sm:left-8">Conheça a coleção</span>
          </Link>
        </section>

        <section className="bg-white px-4 py-10 sm:px-8 lg:py-14" aria-labelledby="launches-title">
          <div className="mx-auto max-w-6xl">
            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-[.24em] text-[var(--gold)]">Acabou de chegar</p>
                <h2 id="launches-title" className="mt-2 text-3xl font-bold">Lançamentos</h2>
              </div>
              <Link href="/catalogo?ordem=recentes" className="text-sm font-bold text-[var(--brown-soft)] underline underline-offset-4">Ver todos</Link>
            </div>
            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {launches.map((product) => (
                <article key={product.slug} className="group">
                  <Link href={`/produto/${product.slug}`} className="block">
                    <div className="relative aspect-square overflow-hidden rounded-xl bg-[#f0e9e1]">
                      <Image src={product.image || "/gueton/logo.png"} alt={product.name} fill sizes="(max-width: 640px) 90vw, (max-width: 1024px) 45vw, 25vw" className="object-cover transition duration-500 group-hover:scale-105" />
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

        <section className="mx-auto max-w-6xl px-4 py-10 sm:px-8 lg:py-14">
          <div className="grid gap-5 sm:grid-cols-2">
            <Link href="/catalogo?categoria=Canecas%20e%20Garrafas" className="group relative overflow-hidden rounded-2xl">
              <Image src="/gueton/marketing/gueton-banner-desktop-strip.png" alt="Canecas e garrafas personalizadas Gueton" width={1624} height={300} sizes="(max-width: 640px) 100vw, 50vw" className="h-52 w-full object-cover transition duration-500 group-hover:scale-105" />
              <span className="absolute inset-x-5 bottom-5 text-xl font-bold text-white drop-shadow-lg">Canecas e garrafas</span>
            </Link>
            <Link href="/catalogo?categoria=Kits" className="group relative overflow-hidden rounded-2xl">
              <Image src="/gueton/marketing/gueton-banner-desktop-wide.png" alt="Kits para presentear Gueton" width={1624} height={300} sizes="(max-width: 640px) 100vw, 50vw" className="h-52 w-full object-cover transition duration-500 group-hover:scale-105" />
              <span className="absolute inset-x-5 bottom-5 text-xl font-bold text-white drop-shadow-lg">Kits para celebrar</span>
            </Link>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
