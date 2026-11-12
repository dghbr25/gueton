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
      <header className="border-b border-[var(--brown)]/10 bg-[#e8e1d8] px-4 pb-3 pt-4 sm:px-8 lg:px-10">
        <div className="mx-auto max-w-6xl">
          <form action="/catalogo" method="get" className="flex items-center gap-3 rounded-full border border-[#bca993] bg-[#f3eee8] px-3 py-2 shadow-[inset_0_1px_0_rgba(255,255,255,0.7)]">
            <label htmlFor="product-search" className="sr-only">Buscar produtos</label>
            <input
              id="product-search"
              name="q"
              type="search"
              placeholder="Busque por produtos, presentes ou categorias"
              className="min-w-0 flex-1 border-none bg-transparent px-2 text-sm text-[var(--brown)] outline-none placeholder:text-[var(--brown-soft)]/70"
            />
            <button
              type="submit"
              className="rounded-full bg-[var(--brown)] px-5 py-2.5 text-sm font-bold text-[var(--cream)] transition hover:bg-[var(--blue)]"
            >
              Buscar
            </button>
          </form>

          <div className="mt-4 flex items-center justify-between gap-4">
            <Link href="/" className="flex items-center gap-3" aria-label="Gueton, início">
              <div className="flex h-11 w-11 items-center justify-center overflow-hidden rounded-full border border-[#c7b49c] bg-[#f7f2ea] p-1 shadow-sm">
                <Image src="/1.svg" alt="Gueton" width={40} height={40} priority className="h-full w-full rounded-full object-cover" />
              </div>
              <span className="text-lg font-bold tracking-[0.2em] text-[var(--brown)]">GUETON</span>
            </Link>

            <nav aria-label="Navegação principal" className="hidden items-center gap-6 text-sm font-medium text-[var(--brown)] lg:flex">
              <Link href="/catalogo" className="transition hover:text-[var(--blue)]">Catálogo</Link>
              <Link href="/#sobre" className="transition hover:text-[var(--blue)]">Sobre</Link>
              <Link href="/#empresas" className="transition hover:text-[var(--blue)]">Empresas e igrejas</Link>
              <Link href="/#contato" className="transition hover:text-[var(--blue)]">Contato</Link>
            </nav>

            <div className="flex items-center gap-2 text-sm text-[var(--brown)]">
              <Link href="/conta" className="hidden rounded-full border border-[var(--brown)]/20 bg-white/40 px-3 py-2 transition hover:bg-white/70 md:block">
                Minha conta
              </Link>
              <Link href="/pedidos" className="hidden rounded-full border border-[var(--brown)]/20 bg-white/40 px-3 py-2 transition hover:bg-white/70 md:block">
                Meus pedidos
              </Link>
              <Link href="/carrinho" className="rounded-full border border-[var(--brown)]/20 bg-white/50 px-4 py-2 font-semibold transition hover:bg-white">
                Carrinho
              </Link>
            </div>
          </div>

          <details className="mt-4 lg:hidden">
            <summary className="cursor-pointer rounded-xl border border-[var(--brown)]/15 bg-white/40 px-4 py-3 text-sm font-bold text-[var(--brown)]">
              Menu e categorias
            </summary>
            <nav aria-label="Categorias da loja" className="grid gap-3 py-4 text-sm text-[var(--brown)]">
              {categories.map((category) => (
                <Link
                  key={category}
                  href={`/catalogo?categoria=${encodeURIComponent(category)}`}
                  className="rounded-lg px-2 py-1 hover:bg-white/60"
                >
                  {category}
                </Link>
              ))}
            </nav>
          </details>

          <nav
            aria-label="Categorias da loja"
            className="mt-4 hidden max-w-6xl gap-5 overflow-auto pb-2 text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--brown-soft)] lg:flex"
          >
            {categories.map((category) => (
              <Link
                key={category}
                href={`/catalogo?categoria=${encodeURIComponent(category)}`}
                className="whitespace-nowrap transition hover:text-[var(--blue)]"
              >
                {category}
              </Link>
            ))}
          </nav>
        </div>
      </header>

      {showHero && (
        <div className="mt-0 overflow-hidden border-b border-[var(--brown)]/15 bg-[#f0e8df]">
          <div className="mx-auto max-w-6xl px-4 py-3 sm:px-8">
            <div className="overflow-hidden rounded-[1.8rem] border border-[#d7cab8] bg-white/40">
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
            </div>
          </div>
        </div>
      )}
    </>
  );
}
