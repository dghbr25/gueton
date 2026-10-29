import Link from "next/link";
import Image from "next/image";
import { BookCarousel } from "@/components/BookCarousel";
import { BrandIntro } from "@/components/BrandIntro";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { PrizeRoulette } from "@/components/PrizeRoulette";
import { ProductSection } from "@/components/ProductSection";
import { WhatsAppButton } from "@/components/StoreTools";
import { products } from "@/lib/products";

const categoryCards = [
  {
    name: "Presentes",
    image: "/gueton/marketing/gueton-banner-desktop-hero.png",
    alt: "Presentes personalizados e papelaria artesanal Gueton",
  },
  {
    name: "Personalizados",
    image: "/gueton/marketing/gueton-banner-desktop-wide.png",
    alt: "Produtos personalizados Gueton em uma composição artesanal",
  },
  {
    name: "Kits",
    image: "/gueton/marketing/gueton-banner-mobile-card.png",
    alt: "Kit de produtos personalizados Gueton",
  },
];

export default function Home() {
  return (
    <>
      <Header />
      <main>
        <BookCarousel />
        <section className="border-y border-[var(--brown)]/10 bg-white/40 px-6 py-16">
          <div className="mx-auto max-w-6xl">
            <p className="text-sm font-bold uppercase tracking-widest text-[var(--gold)]">Escolha seu caminho</p>
            <div className="mt-6 grid gap-4 sm:grid-cols-3">
              {categoryCards.map((item) => (
                <Link
                  className="group overflow-hidden rounded-3xl border border-[var(--brown)]/10 bg-white/70"
                  href={`/catalogo?categoria=${item.name}`}
                  key={item.name}
                >
                  <div className="relative aspect-[537/268] overflow-hidden">
                    <Image
                      src={item.image}
                      alt={item.alt}
                      fill
                      sizes="(max-width: 639px) 100vw, 33vw"
                      className="object-cover transition duration-500 group-hover:scale-[1.04]"
                    />
                  </div>
                  <div className="p-6">
                    <span className="text-xl font-bold">{item.name}</span>
                    <span className="mt-3 block text-sm text-[var(--brown-soft)]">Para celebrar do seu jeito →</span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
        <section className="mx-auto max-w-6xl px-6 py-16 sm:px-10" aria-label="Inspiração artesanal">
          <Link href="/catalogo" className="group block overflow-hidden rounded-[2rem]">
            <Image
              src="/gueton/marketing/gueton-banner-desktop-strip.png"
              alt="Produtos personalizados e papelaria artesanal Gueton"
              width={1624}
              height={116}
              sizes="(max-width: 1280px) 100vw, 1152px"
              className="aspect-[1624/116] h-auto w-full object-cover transition duration-500 group-hover:scale-[1.02]"
            />
          </Link>
        </section>
        <ProductSection title="Mais vendidos" eyebrow="Favoritos da casa" products={products.filter((product) => product.section === "mais-vendidos")} />
        <ProductSection title="Presentes para emocionar" eyebrow="Presentes" products={products.filter((product) => product.section === "presentes")} />
        <ProductSection title="Personalize cada detalhe" eyebrow="Personalizados" products={products.filter((product) => product.section === "personalizados")} />
        <ProductSection title="Kits para celebrar" eyebrow="Kits" products={products.filter((product) => product.section === "kits")} />
        <ProductSection title="Novidades e coleções" eyebrow="Acabou de chegar" products={products.filter((product) => product.section === "novidades")} />
        <section className="px-6 py-16 text-center">
          <h2 className="text-3xl font-bold">Receba novidades e inspiração</h2>
          <p className="mt-3 text-[var(--brown-soft)]">Newsletter demonstrativa — nenhum cadastro real é realizado.</p>
          <form className="mx-auto mt-6 flex max-w-lg gap-2">
            <input className="min-w-0 flex-1 rounded-full border border-[var(--brown)]/20 px-5" type="email" placeholder="seu@email.com" aria-label="Seu e-mail" />
            <button type="button" className="rounded-full bg-[var(--brown)] px-5 py-3 font-bold text-[var(--cream)]">Quero receber</button>
          </form>
        </section>
      </main>
      <Footer />
      <BrandIntro />
      <PrizeRoulette />
      <WhatsAppButton />
    </>
  );
}
