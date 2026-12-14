import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { WhatsAppButton } from "@/components/StoreTools";
import type { V3Config } from "@/lib/contracts/experiences";
import { getExperience } from "@/lib/experiences";
import { formatPrice, products } from "@/lib/products";

const featuredProducts = products.slice(0, 4);
const palette = [
  ["#2C3E50", "Azul Noturno"],
  ["#4A6583", "Azul Ardósia"],
  ["#7E97B3", "Azul Suave"],
  ["#C8D6E5", "Azul Névoa"],
  ["#F0F4F8", "Azul Gelo"],
  ["#DFC8A6", "Areia Dourada"],
];

function CollectionGrid({ config }: { config: V3Config["collections"] }) {
  return (
    <section className="px-4 py-14 sm:px-8 lg:py-20" aria-labelledby="collections-title">
      <div className="mx-auto max-w-6xl">
        <div className="mb-7 flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[.22em] text-[var(--brown-soft)]">{config.eyebrow}</p>
            <h2 id="collections-title" className="mt-2 font-serif text-3xl font-semibold sm:text-4xl">{config.title}</h2>
          </div>
          <Link href="/catalogo" className="shrink-0 text-sm font-bold text-[var(--brown)] underline underline-offset-4">Ver catálogo</Link>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {config.items.map((collection, index) => (
            <Link
              key={`${collection.name}-${index}`}
              href={`/catalogo?categoria=${encodeURIComponent(collection.name)}`}
              className="group overflow-hidden rounded-2xl border border-[var(--store-border)]/50 bg-[var(--store-surface)]"
            >
              <div className="relative aspect-[4/3] overflow-hidden bg-[var(--store-surface-muted)]">
                {collection.image && <Image src={collection.image} alt="" fill sizes="(max-width: 640px) 90vw, (max-width: 1024px) 45vw, 25vw" className="object-cover transition duration-500 group-hover:scale-105" />}
              </div>
              <div className="flex items-center justify-between p-4">
                <span className="font-semibold">{collection.name}</span>
                <span aria-hidden="true" className="text-[var(--brown-soft)] transition-transform group-hover:translate-x-1">→</span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

function FeaturedProducts({ config }: { config: V3Config["featured"] }) {
  return (
    <section className="bg-[var(--store-surface)] px-4 py-14 sm:px-8 lg:py-20" aria-labelledby="featured-title">
      <div className="mx-auto max-w-6xl">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[.22em] text-[var(--brown-soft)]">{config.eyebrow}</p>
            <h2 id="featured-title" className="mt-2 font-serif text-3xl font-semibold sm:text-4xl">{config.title}</h2>
          </div>
          <Link href="/catalogo" className="shrink-0 text-sm font-bold text-[var(--brown)] underline underline-offset-4">Ver todos</Link>
        </div>
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {featuredProducts.map((product) => (
            <article key={product.slug} className="group">
              <Link href={`/produto/${product.slug}`} className="block">
                <div className="relative aspect-square overflow-hidden rounded-2xl bg-[var(--store-product-surface)]">
                  <Image src={product.image || "/1.svg"} alt={product.name} fill sizes="(max-width: 640px) 90vw, (max-width: 1024px) 45vw, 25vw" className="object-cover transition duration-500 group-hover:scale-105" />
                  {product.badge && <span className="absolute left-3 top-3 rounded-full bg-[var(--brown)] px-3 py-1 text-xs font-bold text-[var(--cream)]">{product.badge}</span>}
                </div>
                <h3 className="mt-4 min-h-12 text-center font-medium leading-tight">{product.name}</h3>
                <p className="mt-2 text-center text-xl font-bold">{formatPrice(product.price)}</p>
              </Link>
              <Link href={`/produto/${product.slug}`} className="mt-4 block rounded-full bg-[var(--brown)] px-4 py-3 text-center text-sm font-bold text-[var(--cream)] transition hover:bg-[var(--blue)]">
                Conhecer produto
              </Link>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function V3Content({ config }: { config: V3Config }) {
  const { hero, cta } = config;
  return (
    <main>
      <section className="overflow-hidden bg-[#2c3e50] text-[#f0f4f8]">
        <div className="mx-auto grid max-w-6xl items-center gap-8 px-5 py-12 sm:px-8 sm:py-16 lg:grid-cols-[1fr_.85fr] lg:gap-12 lg:py-20">
          <div className="relative z-10">
            <p className="inline-flex items-center gap-2 rounded-full border border-[#dfc8a6]/60 px-4 py-2 text-xs font-semibold uppercase tracking-[.18em] text-[#dfc8a6]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#dfc8a6]" />
              {hero.badge}
            </p>
            <h1 className="mt-6 max-w-xl font-serif text-4xl font-semibold leading-[1.08] sm:text-5xl lg:text-6xl">{hero.title}</h1>
            <p className="mt-5 max-w-lg text-base leading-7 text-[#f0f4f8]/80 sm:text-lg">{hero.subtitle}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href={hero.primaryCta.href} className="rounded-full bg-[#dfc8a6] px-6 py-3.5 text-sm font-bold text-[#2c3e50] transition hover:bg-[#f0f4f8]">
                {hero.primaryCta.label}
              </Link>
              <Link href={hero.secondaryCta.href} className="rounded-full border border-[#f0f4f8]/40 px-6 py-3.5 text-sm font-semibold text-[#f0f4f8] transition hover:border-[#dfc8a6] hover:text-[#dfc8a6]">
                {hero.secondaryCta.label}
              </Link>
            </div>
            <div className="mt-10 flex items-center gap-2" aria-label="Paleta Gueton 2027">
              {palette.map(([color, name]) => (
                <span key={name} title={name} className="h-5 w-5 rounded-full border border-white/30 sm:h-6 sm:w-6" style={{ backgroundColor: color }} />
              ))}
              <span className="ml-1 text-xs text-[#f0f4f8]/70">Nossa nova paleta</span>
            </div>
          </div>
          <div className="relative mx-auto w-full max-w-[470px]">
            <div className="absolute -inset-5 rounded-[2rem] border border-[#7e97b3]/40" />
            <div className="relative aspect-[4/3] overflow-hidden rounded-[1.5rem] bg-[#4a6583] shadow-2xl">
              {hero.image && <Image src={hero.image} alt={hero.imageAlt} fill priority sizes="(max-width: 1024px) 90vw, 470px" className="object-cover" />}
            </div>
            {hero.floatingLabel && (
              <div className="absolute -bottom-5 -left-3 rounded-xl bg-[#f0f4f8] px-4 py-3 text-sm font-semibold text-[#2c3e50] shadow-lg sm:-left-7 sm:px-5">
                {hero.floatingLabel}
              </div>
            )}
          </div>
        </div>
      </section>
      <CollectionGrid config={config.collections} />
      <FeaturedProducts config={config.featured} />
      <section id="sobre" className="scroll-mt-28 px-4 py-14 sm:px-8 lg:py-20">
        <div className="mx-auto grid max-w-6xl gap-8 rounded-3xl border border-[var(--store-border)]/50 bg-[var(--store-surface)] p-7 sm:p-10 lg:grid-cols-[.8fr_1.2fr] lg:p-12">
          <div>
            <p className="text-xs font-bold uppercase tracking-[.22em] text-[var(--brown-soft)]">Sobre a Gueton</p>
            <h2 className="mt-3 font-serif text-3xl font-semibold">Personalização que transforma ideias em produtos com significado.</h2>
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
      <section id="empresas" className="scroll-mt-28 bg-[var(--store-surface-muted)] px-4 py-14 sm:px-8 lg:py-20">
        <div className="mx-auto max-w-4xl text-center">
          <p className="text-xs font-bold uppercase tracking-[.22em] text-[var(--brown-soft)]">Projetos em quantidade</p>
          <h2 className="mt-3 font-serif text-3xl font-semibold">Personalizados para empresas e igrejas</h2>
          <p className="mx-auto mt-4 max-w-2xl leading-7 text-[var(--brown-soft)]">
            Desenvolvemos produtos personalizados para empresas, escolas, igrejas e instituições.
            Envie sua ideia para avaliarmos as possibilidades, quantidades e prazo do seu projeto.
          </p>
          <a href="#contato" className="mt-7 inline-block rounded-full bg-[var(--brown)] px-6 py-3 text-sm font-bold text-[var(--cream)] transition hover:bg-[var(--blue)]">
            Solicitar um orçamento
          </a>
        </div>
      </section>
      <section id="orcamento" className="scroll-mt-28 px-4 py-14 sm:px-8 lg:py-20">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 rounded-3xl bg-[var(--store-surface-muted)] p-7 sm:p-10 lg:flex-row lg:items-center">
          <div>
            <p className="text-xs font-bold uppercase tracking-[.22em] text-[var(--brown-soft)]">{cta.eyebrow}</p>
            <h2 className="mt-2 max-w-2xl font-serif text-3xl font-semibold sm:text-4xl">{cta.title}</h2>
            <p className="mt-3 max-w-xl leading-7 text-[var(--brown-soft)]">{cta.text}</p>
          </div>
          <a href={`https://wa.me/5521966377435?text=${encodeURIComponent(cta.whatsappMessage)}`} target="_blank" rel="noreferrer" className="shrink-0 rounded-full bg-[var(--brown)] px-6 py-3.5 text-sm font-bold text-[var(--cream)] transition hover:bg-[var(--blue)]">
            {cta.buttonLabel}
          </a>
        </div>
      </section>
      <section id="contato" className="scroll-mt-28 bg-[var(--brown)] px-4 py-14 text-[var(--cream)] sm:px-8 lg:py-20">
        <div className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-[1.2fr_.8fr] lg:items-center">
          <div>
            <p className="text-xs font-bold uppercase tracking-[.22em] text-[var(--cream)]/70">Fale com a Gueton</p>
            <h2 className="mt-3 font-serif text-3xl font-semibold">Conte o que você imaginou.</h2>
            <p className="mt-4 max-w-xl leading-7 text-[var(--cream)]/80">
              Para projetos personalizados, pedidos em quantidade e dúvidas sobre materiais,
              pagamento ou envio, fale diretamente com nosso atendimento.
            </p>
            <a
              href="https://wa.me/5521966377435?text=Ol%C3%A1%21%20Quero%20solicitar%20um%20or%C3%A7amento%20para%20um%20produto%20personalizado."
              target="_blank"
              rel="noreferrer"
              className="mt-7 inline-block rounded-full bg-[var(--gold)] px-6 py-3 text-sm font-bold text-[var(--brown)] transition hover:bg-[var(--cream)]"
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
    </main>
  );
}

async function V3Experience() {
  const { enabled, config } = await getExperience("v3");
  // Com a experiência principal desativada no admin, a loja volta para a V1.
  if (!enabled) redirect("/v1");
  return <V3Content config={config} />;
}

export default function Home() {
  return (
    <>
      <Header />
      <Suspense fallback={<div className="min-h-[60vh]" aria-busy="true" />}>
        <V3Experience />
      </Suspense>
      <Footer />
      <WhatsAppButton />
    </>
  );
}
