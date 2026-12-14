import Link from "next/link";
import Image from "next/image";
import { BookCarousel } from "@/components/BookCarousel";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { ProductSection } from "@/components/ProductSection";
import { StorefrontVersionSwitcher } from "@/components/StorefrontVersionSwitcher";
import { WhatsAppButton } from "@/components/StoreTools";
import { Suspense } from "react";
import { products as staticProducts, type Product } from "@/lib/products";
import { fallbackCategories, getStorefrontCategories, getStorefrontProducts } from "@/lib/storefront";

const categoryImages: Record<string, { image: string; alt: string }> = {
  presentes: { image: "/gueton/marketing/gueton-banner-desktop-hero.png", alt: "Presentes personalizados Gueton" },
  personalizados: { image: "/gueton/marketing/gueton-banner-desktop-wide.png", alt: "Produtos personalizados Gueton" },
  "personalizados em 3d": { image: "/gueton/products/garrafas/garrafa-03.png", alt: "Produto personalizado em destaque" },
  "empresas e igrejas": { image: "/gueton/products/canecas/caneca-12.png", alt: "Caneca personalizada para empresas e instituições" },
  kits: { image: "/gueton/marketing/gueton-banner-mobile-card.png", alt: "Kit de produtos personalizados Gueton" },
  "canecas e garrafas": { image: "/gueton/products/canecas/caneca-01.png", alt: "Canecas e garrafas personalizadas" },
};
const defaultCategoryImage = { image: "/gueton/marketing/gueton-banner-mobile-card.png", alt: "Produtos personalizados Gueton" };

function HomeCatalogView({ categories, products }: { categories: string[]; products: Product[] }) {
  return (
    <>
      <section className="border-y border-[var(--brown)]/10 bg-white/40 px-6 py-16">
        <div className="mx-auto max-w-6xl">
          <p className="text-sm font-bold uppercase tracking-widest text-[var(--gold)]">Escolha seu caminho</p>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {categories.map((name) => {
              const item = categoryImages[name.toLocaleLowerCase("pt-BR")] ?? defaultCategoryImage;
              return (
                <Link
                  className="group overflow-hidden rounded-3xl border border-[var(--brown)]/10 bg-white/70"
                  href={`/catalogo?categoria=${encodeURIComponent(name)}`}
                  key={name}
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
                    <span className="text-xl font-bold">{name}</span>
                    <span className="mt-3 block text-sm text-[var(--brown-soft)]">Para celebrar do seu jeito →</span>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>
      <ProductSection title="Mais vendidos" eyebrow="Favoritos da casa" products={products.filter((product) => product.section === "mais-vendidos")} />
      <ProductSection title="Presentes para emocionar" eyebrow="Presentes" products={products.filter((product) => product.section === "presentes")} />
      <ProductSection title="Personalize cada detalhe" eyebrow="Personalizados" products={products.filter((product) => product.section === "personalizados")} />
      <ProductSection title="Kits para celebrar" eyebrow="Kits" products={products.filter((product) => product.section === "kits")} />
      <ProductSection title="Novidades e coleções" eyebrow="Acabou de chegar" products={products.filter((product) => product.section === "novidades")} />
    </>
  );
}

async function HomeCatalog() {
  const [categories, products] = await Promise.all([getStorefrontCategories(), getStorefrontProducts()]);
  return <HomeCatalogView categories={categories} products={products} />;
}

export default function Home() {
  return (
    <>
      <StorefrontVersionSwitcher activeVersion="v1" />
      <Header classic homeHref="/v1" anchorBase="/v1" />
      <main>
        <BookCarousel />
        <Suspense fallback={<HomeCatalogView categories={fallbackCategories} products={staticProducts} />}>
          <HomeCatalog />
        </Suspense>
        <section id="sobre" className="px-6 py-16 sm:px-10">
          <div className="mx-auto grid max-w-6xl gap-8 rounded-[2rem] border border-[var(--brown)]/10 bg-white/60 p-8 lg:grid-cols-[.8fr_1.2fr] lg:p-12">
            <div>
              <p className="text-sm font-bold uppercase tracking-widest text-[var(--gold)]">Sobre a Gueton</p>
              <h2 className="mt-3 text-3xl font-bold">Personalização que transforma ideias em produtos com significado.</h2>
            </div>
            <div className="space-y-4 leading-7 text-[var(--brown-soft)]">
              <p>
                Desenvolvemos produtos personalizados para pessoas, empresas, escolas, igrejas,
                profissionais e instituições. Cada projeto é pensado com cuidado, atenção aos
                detalhes e acabamento de qualidade.
              </p>
              <p>
                Nossas peças são produzidas de acordo com cada projeto. Para itens personalizados,
                o prazo de produção é de até 20 dias úteis após a aprovação da arte e/ou confirmação
                do pedido, conforme as condições de cada produto.
              </p>
              <p>
                O prazo de produção é diferente do prazo de transporte. A modalidade de envio e o
                prazo de entrega devem ser confirmados no atendimento.
              </p>
            </div>
          </div>
        </section>
        <section id="empresas" className="border-y border-[var(--brown)]/10 bg-[var(--store-surface-muted)] px-6 py-16">
          <div className="mx-auto max-w-4xl text-center">
            <p className="text-sm font-bold uppercase tracking-widest text-[var(--gold)]">Projetos em quantidade</p>
            <h2 className="mt-3 text-3xl font-bold">Personalizados para empresas e igrejas</h2>
            <p className="mx-auto mt-4 max-w-2xl leading-7 text-[var(--brown-soft)]">
              Desenvolvemos produtos personalizados para empresas, escolas, igrejas e instituições.
              Envie sua ideia para avaliarmos as possibilidades, quantidades e prazo do seu projeto.
            </p>
            <a href="#contato" className="mt-7 inline-block rounded-full bg-[var(--brown)] px-6 py-3 text-sm font-bold text-[var(--cream)]">
              Solicitar um orçamento
            </a>
          </div>
        </section>
        <section id="contato" className="bg-[var(--blue)] px-6 py-16 text-[var(--cream)] sm:px-10">
          <div className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-[1.2fr_.8fr] lg:items-center">
            <div>
              <p className="text-sm font-bold uppercase tracking-widest text-[var(--cream)]/70">Fale com a Gueton</p>
              <h2 className="mt-3 text-3xl font-bold">Conte o que você imaginou.</h2>
              <p className="mt-4 max-w-xl leading-7 text-[var(--cream)]/80">
                Para projetos personalizados, pedidos em quantidade e dúvidas sobre materiais,
                pagamento ou envio, fale diretamente com nosso atendimento.
              </p>
              <a
                href="https://wa.me/5521966377435?text=Ol%C3%A1%21%20Quero%20solicitar%20um%20or%C3%A7amento%20para%20um%20produto%20personalizado."
                target="_blank"
                rel="noreferrer"
                className="mt-7 inline-block rounded-full bg-[var(--cream)] px-6 py-3 text-sm font-bold text-[var(--brown)]"
              >
                Solicitar orçamento pelo WhatsApp
              </a>
            </div>
            <div className="rounded-3xl bg-[var(--cream)]/10 p-6 text-sm leading-7">
              <h3 className="font-bold">Atendimento</h3>
              <p className="mt-3 text-[var(--cream)]/80">Segunda a sexta: 9h às 18h</p>
              <p className="text-[var(--cream)]/80">Sábado: 9h às 12h</p>
              <a href="mailto:guetonpersonalizados@gmail.com" className="mt-3 block underline underline-offset-4">
                guetonpersonalizados@gmail.com
              </a>
              <p className="mt-5 font-bold">Pagamentos</p>
              <p className="text-[var(--cream)]/80">Consulte as modalidades disponíveis no atendimento.</p>
              <p className="mt-5 font-bold">Envios</p>
              <p className="text-[var(--cream)]/80">Consulte opções, prazo de transporte e disponibilidade para sua região.</p>
            </div>
          </div>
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
      <Footer classic anchorBase="/v1" />
      <WhatsAppButton />
    </>
  );
}
