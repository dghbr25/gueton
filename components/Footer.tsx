import Link from "next/link";
import Image from "next/image";

export function Footer() {
  return (
    <footer id="contato" className="bg-[var(--brown)] px-6 py-12 text-[var(--cream)] sm:px-10">
      <div className="mx-auto grid max-w-6xl gap-10 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <Link href="/" className="inline-flex items-center gap-3" aria-label="Gueton, início">
            <Image src="/gueton/logo.png" alt="Gueton" width={64} height={64} className="h-16 w-16 rounded-full object-cover" />
            <span className="font-bold tracking-[.18em]">GUETON</span>
          </Link>
          <p className="mt-3 text-sm leading-6 text-[var(--cream)]/70">Presentes que transformam histórias em detalhes para guardar.</p>
        </div>
        <div>
          <h2 className="font-bold">Explorar</h2>
          <div className="mt-3 grid gap-2 text-sm text-[var(--cream)]/75">
            <Link href="/catalogo">Catálogo</Link>
            <Link href="/#sobre">Sobre a Gueton</Link>
            <Link href="/carrinho">Carrinho</Link>
          </div>
        </div>
        <div>
          <h2 className="font-bold">Atendimento</h2>
          <p className="mt-3 text-sm leading-6 text-[var(--cream)]/75">Fale com a gente pelas redes da marca. Estamos aqui para ajudar.</p>
        </div>
        <div>
          <h2 className="font-bold">Compra segura</h2>
          <p className="mt-3 text-sm leading-6 text-[var(--cream)]/75">Pagamento e entrega exibidos de forma demonstrativa. Nenhuma transação é processada neste site.</p>
        </div>
      </div>
      <div className="mx-auto mt-10 max-w-6xl border-t border-white/15 pt-5 text-xs text-[var(--cream)]/60">Gueton Personalizados — conteúdo demonstrativo, sem CNPJ ou endereço comercial informado.</div>
    </footer>
  );
}
