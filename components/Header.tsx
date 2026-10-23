import Link from "next/link";

const categories = [
  "Presentes",
  "Personalizados",
  "Kits",
  "Canecas e Garrafas",
  "Papelaria",
  "Coleções",
  "Mais vendidos",
];

export function Header() {
  return (
    <>
      <div className="bg-[var(--blue)] px-4 py-2 text-center text-xs font-bold tracking-wide text-[var(--cream)]">
        Frete especial em pedidos selecionados — feito com carinho
      </div>
      <header className="border-b border-[var(--brown)]/10 bg-[var(--cream)] px-5 py-5 sm:px-10">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-5">
          <Link href="/" className="text-lg font-bold tracking-[0.2em]" aria-label="Gueton, início">
            GUETON
          </Link>
          <nav aria-label="Navegação principal" className="hidden gap-6 text-sm font-medium lg:flex">
            <Link href="/catalogo">Catálogo</Link>
            <Link href="/#sobre">Sobre</Link>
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
      </header>
    </>
  );
}
