import Link from "next/link";

export default function Home() {
  return (
    <main className="min-h-screen bg-[var(--cream)] text-[var(--brown)]">
      <header className="border-b border-[color:var(--brown)]/10 px-6 py-5 sm:px-10">
        <div className="mx-auto flex max-w-6xl items-center justify-between">
          <Link href="/" className="text-lg font-bold tracking-[0.18em]">
            GUETON
          </Link>
          <nav aria-label="NavegaÃƒÂ§ÃƒÂ£o principal" className="hidden gap-8 text-sm font-medium sm:flex">
            <Link className="transition-colors hover:text-[var(--blue)]" href="/catalogo">
              ColeÃƒÂ§ÃƒÂ£o
            </Link>
            <Link className="transition-colors hover:text-[var(--blue)]" href="/#sobre">
              Sobre a Gueton
            </Link>
            <Link className="transition-colors hover:text-[var(--blue)]" href="/#contato">
              Contato
            </Link>
          </nav>
          <Link href="/carrinho"
            type="button"
            aria-label="Abrir carrinho"
            className="rounded-full border border-[var(--brown)]/20 px-4 py-2 text-sm font-semibold transition-colors hover:border-[var(--gold)] hover:text-[var(--gold)]"
          >
            Carrinho (0)
          </Link>
        </div>
      </header>

      <section className="mx-auto grid max-w-6xl gap-12 px-6 py-16 sm:px-10 sm:py-24 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
        <div>
          <p className="mb-5 text-sm font-bold uppercase tracking-[0.24em] text-[var(--gold)]">
            Feito para ser lembrado
          </p>
          <h1 className="max-w-2xl text-5xl font-bold leading-[1.05] tracking-tight sm:text-7xl">
            Presentes com significado, feitos por vocÃƒÂª.
          </h1>
          <p className="mt-7 max-w-xl text-lg leading-8 text-[var(--brown-soft)]">
            Personalizados que transformam histÃƒÂ³rias, pessoas e momentos especiais em algo para guardar.
          </p>
          <div className="mt-9 flex flex-wrap gap-4">
            <Link
              href="/catalogo"
              className="rounded-full bg-[var(--brown)] px-6 py-3 text-sm font-bold text-[var(--cream)] transition-transform hover:-translate-y-0.5"
            >
              ConheÃƒÂ§a a coleÃƒÂ§ÃƒÂ£o
            </Link>
            <Link
              href="/#sobre"
              className="rounded-full border border-[var(--brown)]/25 px-6 py-3 text-sm font-bold transition-colors hover:border-[var(--blue)] hover:text-[var(--blue)]"
            >
              Nossa histÃƒÂ³ria
            </Link>
          </div>
        </div>
        <div className="relative min-h-80 overflow-hidden rounded-[2rem] bg-[var(--brown)] p-8 text-[var(--cream)] shadow-xl sm:min-h-96">
          <div className="absolute -right-16 -top-20 h-56 w-56 rounded-full border-[18px] border-[var(--gold)]/70" />
          <div className="absolute -bottom-24 -left-16 h-56 w-56 rounded-full border-[18px] border-[var(--blue)]/70" />
          <div className="relative flex h-full min-h-64 flex-col justify-end">
            <span className="mb-3 text-6xl" aria-hidden="true">
              ?
            </span>
            <p className="max-w-xs text-2xl font-semibold leading-tight">
              Seu momento. Seu jeito. Sua Gueton.
            </p>
          </div>
        </div>
      </section>

      <section id="colecao" className="border-y border-[var(--brown)]/10 bg-white/35 px-6 py-16 sm:px-10">
        <div className="mx-auto max-w-6xl">
          <p className="text-sm font-bold uppercase tracking-[0.2em] text-[var(--gold)]">Em destaque</p>
          <div className="mt-4 grid gap-5 sm:grid-cols-3">
            {["Para celebrar", "Para presentear", "Para guardar"].map((title, index) => (
              <article key={title} className="rounded-3xl border border-[var(--brown)]/10 bg-[var(--cream)] p-6">
                <div className="mb-12 flex h-28 items-end rounded-2xl bg-[var(--brown)]/10 p-4 text-4xl" aria-hidden="true">
                  {["Ã¢â„¢Â¡", "Ã¢Å“Â§", "Ã¢â€”â€¡"][index]}
                </div>
                <h2 className="text-xl font-bold">{title}</h2>
                <p className="mt-2 text-sm leading-6 text-[var(--brown-soft)]">
                  Uma seleÃƒÂ§ÃƒÂ£o pensada para fazer cada ocasiÃƒÂ£o ter a sua prÃƒÂ³pria memÃƒÂ³ria.
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="sobre" className="mx-auto max-w-6xl px-6 py-16 sm:px-10 sm:py-24">
        <div className="max-w-2xl">
          <p className="text-sm font-bold uppercase tracking-[0.2em] text-[var(--blue)]">Sobre a Gueton</p>
          <h2 className="mt-4 text-3xl font-bold sm:text-4xl">Detalhes que carregam histÃƒÂ³rias.</h2>
          <p className="mt-5 text-lg leading-8 text-[var(--brown-soft)]">
            Estamos construindo uma experiÃƒÂªncia de compra acolhedora, simples e feita para que a sua ideia vire
            presente.
          </p>
        </div>
      </section>

      <footer id="contato" className="bg-[var(--brown)] px-6 py-8 text-[var(--cream)] sm:px-10">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 text-sm sm:flex-row sm:items-center sm:justify-between">
          <p className="font-bold tracking-[0.15em]">GUETON PERSONALIZADOS</p>
          <p className="text-[var(--cream)]/70">Uma nova coleÃƒÂ§ÃƒÂ£o estÃƒÂ¡ chegando.</p>
        </div>
      </footer>
    </main>
  );
}

