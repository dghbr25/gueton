import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { ProductCard } from "@/components/ProductCard";
import { getStorefrontCategories, getStorefrontProducts } from "@/lib/storefront";
import type { Metadata } from "next";
import Image from "next/image";

export const metadata: Metadata = { title: "Catálogo | Gueton" };
export const instant = false;

const categoryBanners: Record<string, { src: string; alt: string; aspect: string }> = {
  personalizados: {
    src: "/gueton/marketing/gueton-banner-desktop-wide.png",
    alt: "Produtos personalizados Gueton",
    aspect: "aspect-[1624/184]",
  },
  kits: {
    src: "/gueton/marketing/gueton-banner-mobile-card.png",
    alt: "Kits de presentes personalizados Gueton",
    aspect: "aspect-[537/268]",
  },
  "personalizados em 3d": {
    src: "/gueton/products/garrafas/garrafa-03.png",
    alt: "Produto personalizado apresentado pela Gueton",
    aspect: "aspect-[537/268]",
  },
  "empresas e igrejas": {
    src: "/gueton/products/canecas/caneca-12.png",
    alt: "Caneca personalizada para projetos corporativos e institucionais",
    aspect: "aspect-[537/268]",
  },
  "linha maternidade": {
    src: "/gueton/kit-isabela.png",
    alt: "Kit personalizado para maternidade",
    aspect: "aspect-[537/268]",
  },
  papelaria: {
    src: "/gueton/caderno-tucano.png",
    alt: "Papelaria personalizada Gueton",
    aspect: "aspect-[537/268]",
  },
  presentes: {
    src: "/gueton/marketing/gueton-banner-desktop-hero.png",
    alt: "Presentes personalizados Gueton",
    aspect: "aspect-[537/268]",
  },
};

type CatalogSearchParams = {
  q?: string;
  categoria?: string;
  ordenar?: string;
};

export default async function Catalogo({ searchParams }: { searchParams: Promise<CatalogSearchParams> }) {
  const { q, categoria, ordenar } = await searchParams;
  const [products, categories] = await Promise.all([getStorefrontProducts(), getStorefrontCategories()]);
  const query = q?.trim().toLocaleLowerCase("pt-BR") ?? "";
  const category = categoria?.trim().toLocaleLowerCase("pt-BR") ?? "";
  const normalizedCategory = category === "canecas" || category === "canecas e garrafas" ? "canecas e garrafas" : category;
  const categoryBanner = categoryBanners[normalizedCategory];
  const sort = ordenar === "nome" || ordenar === "menor-preco" || ordenar === "maior-preco" || ordenar === "avaliacao" ? ordenar : "relevancia";
  const filtered = products.filter((product) => {
    const matchesQuery =
      !query ||
      [product.name, product.description, product.category].some((value) =>
        value.toLocaleLowerCase("pt-BR").includes(query),
      );
    const matchesCategory = !normalizedCategory || product.category.toLocaleLowerCase("pt-BR") === normalizedCategory;
    return matchesQuery && matchesCategory;
  });
  const shown = [...filtered].sort((a, b) => {
    if (sort === "nome") return a.name.localeCompare(b.name, "pt-BR");
    if (sort === "menor-preco") return a.price - b.price;
    if (sort === "maior-preco") return b.price - a.price;
    if (sort === "avaliacao") return b.rating - a.rating;
    return 0;
  });
  const filters = ["Todos", ...categories];
  const filterHref = (filter: string) => {
    const params = new URLSearchParams();
    if (filter !== "Todos") params.set("categoria", filter);
    if (q?.trim()) params.set("q", q.trim());
    if (sort !== "relevancia") params.set("ordenar", sort);
    const queryString = params.toString();
    return queryString ? `/catalogo?${queryString}` : "/catalogo";
  };

  return (
    <>
      <Header />
      <main className="mx-auto max-w-6xl px-6 py-14 sm:px-10">
        <p className="text-sm font-bold uppercase tracking-widest text-[var(--gold)]">Catálogo</p>
        <h1 className="mt-3 text-4xl font-bold sm:text-6xl">Feito para ser lembrado.</h1>
        <p className="mt-5 max-w-xl text-lg text-[var(--brown-soft)]">Escolha uma peça e imagine seu jeito de personalizar.</p>
        {categoryBanner && (
          <div className="relative mt-8 overflow-hidden rounded-[2rem]">
            <Image
              src={categoryBanner.src}
              alt={categoryBanner.alt}
              width={1624}
              height={285}
              sizes="(max-width: 1280px) 100vw, 1152px"
              className={`${categoryBanner.aspect} h-auto w-full object-cover`}
            />
          </div>
        )}
        <div className="mt-8 flex flex-col gap-4 rounded-3xl border border-[var(--brown)]/10 bg-white/50 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap gap-2">
          {filters.map((filter) => {
            const active = filter === "Todos" ? !normalizedCategory : normalizedCategory === filter.toLocaleLowerCase("pt-BR");
            return (
            <a
              key={filter}
              href={filterHref(filter)}
              className={`rounded-full border px-4 py-2 text-sm font-semibold transition-colors ${active ? "border-[var(--brown)] bg-[var(--brown)] text-[var(--cream)]" : "border-[var(--brown)]/20 hover:bg-[var(--brown)]/5"}`}
            >
              {filter}
            </a>
            );
          })}
          </div>
          <form method="get" className="flex items-center gap-2 text-sm">
            {q?.trim() && <input type="hidden" name="q" value={q.trim()} />}
            {categoria?.trim() && <input type="hidden" name="categoria" value={categoria.trim()} />}
            <label htmlFor="ordenar" className="font-semibold text-[var(--brown-soft)]">Ordenar:</label>
            <select id="ordenar" name="ordenar" defaultValue={sort} className="rounded-full border border-[var(--brown)]/20 bg-white px-3 py-2 outline-none">
              <option value="relevancia">Relevância</option>
              <option value="nome">Nome</option>
              <option value="menor-preco">Menor preço</option>
              <option value="maior-preco">Maior preço</option>
              <option value="avaliacao">Avaliação</option>
            </select>
          </form>
        </div>
        <div className="mt-6 flex flex-wrap items-center justify-between gap-2 text-sm text-[var(--brown-soft)]">
          <p>{shown.length} {shown.length === 1 ? "produto encontrado" : "produtos encontrados"}</p>
          {query && <p>Busca por <strong>&quot;{q}&quot;</strong></p>}
        </div>
        {shown.length > 0 ? (
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {shown.map((product) => <ProductCard key={product.slug} product={product} />)}
          </div>
        ) : (
          <div className="mt-10 rounded-3xl border border-dashed border-[var(--brown)]/25 bg-white/50 p-10 text-center">
            <h2 className="text-xl font-bold">Nenhum produto encontrado</h2>
            <p className="mt-2 text-sm text-[var(--brown-soft)]">Tente buscar por outro nome, categoria ou presente.</p>
            <a href="/catalogo" className="mt-5 inline-block rounded-full bg-[var(--brown)] px-5 py-3 text-sm font-bold text-[var(--cream)]">
              Ver todos os produtos
            </a>
          </div>
        )}
      </main>
      <Footer />
    </>
  );
}
