import Link from "next/link";
import Image from "next/image";

const categories = [
  "Presentes",
  "Personalizados",
  "Personalizados em 3D",
  "Empresas e Igrejas",
  "Kits",
  "Canecas e Garrafas",
  "Papelaria",
  "Coleções",
  "Mais vendidos",
];

export function Header({ showHero = true }: { showHero?: boolean }) {
  return (
    <>
      <div className="bg-[var(--blue)] px-4 py-2 text-center text-xs font-bold tracking-wide text-[var(--cream)]">
        Frete especial em pedidos selecionados — feito com carinho
      </div>
      <header className="border-b border-[var(--brown)]/10 bg-[#f7ead8] px-5 py-5 sm:px-10">
        <div className="mx-auto max-w-6xl">
          <form action="/catalogo" method="get" className="mx-auto flex max-w-6xl gap-2">
            <label htmlFor="product-search" className="sr-only">Buscar produtos</label>
            <input
              id="product-search"
              name="q"
              type="search"
              placeholder="Busque por produtos, presentes ou categorias"
              className="min-w-0 flex-1 rounded-full border border-[var(--brown)]/20 bg-[#f7ead8] px-5 py-3 text-sm outline-none transition focus:border-[var(--gold)] focus:ring-2 focus:ring-[var(--gold)]/30"
            />
            <button type="submit" className="rounded-full bg-[var(--brown)] px-5 py-3 text-sm font-bold text-[var(--cream)] transition hover:bg-[var(--blue)]">
              Buscar
            </button>
          </form>
          <div className="flex items-center justify-between gap-5">
            <Link href="/" className="flex items-center gap-3" aria-label="Gueton, início">
              <Image src="/gueton/logo.png" alt="Gueton" width={44} height={44} priority className="h-11 w-11 rounded-full object-cover" />
              <span className="text-lg font-bold tracking-[0.2em]">GUETON</span>
            </Link>
            <nav aria-label="Navegação principal" className="hidden gap-6 text-sm font-medium lg:flex">
              <Link href="/catalogo">Catálogo</Link>
              <Link href="/#sobre">Sobre</Link>
              <Link href="/#empresas">Empresas e igrejas</Link>
              <Link href="/#contato">Contato</Link>
            </nav>
            <div className="flex items-center gap-2 text-sm">
              <Link href="/conta" className="hidden rounded-full px-3 py-2 md:block">
                Minha conta
              </Link>
              <Link href="/pedidos" className="hidden rounded-full px-3 py-2 md:block">
                Meus pedidos
              </Link>
              <Link href="/carrinho" className="rounded-full border border-[var(--brown)]/25 px-4 py-2 font-semibold">
                Carrinho
              </Link>
            </div>
          </div>
          <details className="mt-4 lg:hidden">
            <summary className="cursor-pointer rounded-xl border border-[var(--brown)]/15 px-4 py-3 text-sm font-bold">
              Menu e categorias
            </summary>
            <nav aria-label="Categorias da loja" className="grid gap-3 py-4 text-sm">
              {categories.map((category) => (
                <Link
                  key={category}
                  href={`/catalogo?categoria=${encodeURIComponent(category)}`}
                  className="rounded-lg px-2 py-1 hover:bg-white"
                >
                  {category}
                </Link>
              ))}
            </nav>
          </details>
          <nav
            aria-label="Categorias da loja"
            className="mx-auto mt-5 hidden max-w-6xl gap-5 overflow-auto text-xs font-bold uppercase tracking-wide lg:flex"
          >
            {categories.map((category) => (
              <Link
                key={category}
                href={`/catalogo?categoria=${encodeURIComponent(category)}`}
                className="whitespace-nowrap hover:text-[var(--blue)]"
              >
                {category}
              </Link>
            ))}
          </nav>
          {showHero && <div className="mt-6 overflow-hidden rounded-[2rem]">
            <Image
              src="/gueton/marketing/gueton-banner-desktop-hero.png"
              alt="Presentes personalizados Gueton feitos com significado"
              width={1536}
              height={768}
              priority
              sizes="(max-width: 1280px) 100vw, 1152px"
              className="hidden h-auto w-full lg:block"
            />
            <Image
              src="/gueton/marketing/gueton-banner-mobile-wide.png"
              alt="Presentes personalizados Gueton feitos com significado"
              width={1536}
              height={768}
              priority
              sizes="100vw"
              className="h-auto w-full lg:hidden"
            />
          </div>}
        </div>
      </header>
    </>
  );
}
