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

export default function Home() {
  return (
    <>
      <Header />
      <main>
        <section className="mx-auto grid max-w-6xl gap-10 px-6 py-20 sm:px-10 lg:grid-cols-[1.1fr_.9fr] lg:items-center">
          <div>
            <p className="text-sm font-bold uppercase tracking-[.24em] text-[var(--gold)]">Feito para ser lembrado</p>
            <h1 className="mt-5 text-5xl font-bold leading-tight sm:text-7xl">Presentes com significado, feitos por você.</h1>
            <p className="mt-7 max-w-xl text-lg leading-8 text-[var(--brown-soft)]">Personalizados que transformam histórias em algo para guardar.</p>
            <Link href="/catalogo" className="mt-9 inline-block rounded-full bg-[var(--brown)] px-7 py-4 font-bold text-[var(--cream)]">Conheça a coleção</Link>
          </div>
          <div className="relative min-h-80 overflow-hidden rounded-[2rem] bg-[var(--brown)]">
            <Image
              src="/gueton/marketing/gueton-hero-desktop.png"
              alt="Papelaria artesanal Gueton com cadernos e materiais naturais"
              fill
              priority
              sizes="(max-width: 1023px) 100vw, 40vw"
              className="hidden object-cover lg:block"
            />
            <Image
              src="/gueton/marketing/gueton-mobile-01.png"
              alt=""
              fill
              sizes="100vw"
              className="object-cover lg:hidden"
            />
          </div>
        </section>
        <BookCarousel />
        <section className="mx-auto max-w-6xl px-6 pb-16 sm:px-10" aria-label="Campanha Gueton">
          <Link href="/catalogo" className="group block overflow-hidden rounded-[2rem]">
            <Image
              src="/gueton/marketing/gueton-banner-campanha-01.png"
              alt="Coleção Gueton de papelaria artesanal"
              width={1536}
              height={768}
              sizes="(max-width: 1280px) 100vw, 1152px"
              className="h-auto w-full transition duration-500 group-hover:scale-[1.02]"
            />
          </Link>
        </section>
        <section className="border-y border-[var(--brown)]/10 bg-white/40 px-6 py-16">
          <div className="mx-auto max-w-6xl">
            <p className="text-sm font-bold uppercase tracking-widest text-[var(--gold)]">Escolha seu caminho</p>
            <div className="mt-6 grid gap-4 sm:grid-cols-3">
              {["Presentes", "Personalizados", "Kits"].map((item) => (
                <Link className="rounded-3xl border border-[var(--brown)]/10 p-7 text-xl font-bold" href={`/catalogo?categoria=${item}`} key={item}>
                  {item}
                  <span className="mt-3 block text-sm font-normal text-[var(--brown-soft)]">Para celebrar do seu jeito →</span>
                </Link>
              ))}
            </div>
          </div>
        </section>
        <section className="mx-auto max-w-6xl px-6 py-16 sm:px-10" aria-label="Inspiração artesanal">
          <div className="grid gap-5 md:grid-cols-2">
            <Link href="/catalogo" className="group overflow-hidden rounded-[2rem]">
              <Image
                src="/gueton/marketing/gueton-banner-campanha-02.png"
                alt="Materiais naturais e cadernos artesanais Gueton"
                width={1536}
                height={768}
                sizes="(max-width: 768px) 100vw, 50vw"
                className="h-auto w-full transition duration-500 group-hover:scale-[1.02]"
              />
            </Link>
            <Link href="/catalogo" className="group overflow-hidden rounded-[2rem]">
              <Image
                src="/gueton/marketing/gueton-banner-campanha-03.png"
                alt="Cartões e papelaria artesanal Gueton"
                width={1536}
                height={768}
                sizes="(max-width: 768px) 100vw, 50vw"
                className="h-auto w-full transition duration-500 group-hover:scale-[1.02]"
              />
            </Link>
          </div>
        </section>
        <ProductSection title="Mais vendidos" eyebrow="Favoritos da casa" products={products.filter((product) => product.section === "mais-vendidos")} />
        <ProductSection title="Presentes para emocionar" eyebrow="Presentes" products={products.filter((product) => product.section === "presentes")} />
        <ProductSection title="Personalize cada detalhe" eyebrow="Personalizados" products={products.filter((product) => product.section === "personalizados")} />
        <ProductSection title="Kits para celebrar" eyebrow="Kits" products={products.filter((product) => product.section === "kits")} />
        <ProductSection title="Novidades e coleções" eyebrow="Acabou de chegar" products={products.filter((product) => product.section === "novidades")} />
        <section className="bg-[var(--blue)] px-6 py-16 text-center text-[var(--cream)]">
          <p className="text-lg">“Uma inspiração demonstrativa para presentear com intenção.”</p>
          <p className="mt-3 text-xs uppercase tracking-widest text-[var(--gold)]">Prova social demonstrativa</p>
        </section>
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
