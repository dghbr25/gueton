import Link from "next/link";
import Image from "next/image";
import { brandLogoSrc } from "@/components/Header";

type FooterProps = {
  // Rodapé clássico (V1/V2) mantém o logo anterior.
  classic?: boolean;
  anchorBase?: string;
};

export function Footer({ classic = false, anchorBase = "/" }: FooterProps) {
  return (
    <footer className="bg-[var(--brown)] px-6 py-12 text-[var(--cream)] sm:px-10">
      <div className="mx-auto grid max-w-6xl gap-10 sm:grid-cols-2 lg:grid-cols-5">
        <div>
          <Link href={classic ? anchorBase : "/"} className="inline-flex items-center gap-3" aria-label="Gueton, início">
            {classic ? (
              <>
                <Image src="/1.svg" alt="Gueton" width={64} height={64} className="h-16 w-16 rounded-full object-cover" />
                <span className="font-bold tracking-[.18em]">GUETON</span>
              </>
            ) : (
              <Image src={brandLogoSrc} alt="Gueton — Papelaria criativa e encadernação personalizada" width={453} height={263} className="h-16 w-32 rounded bg-[var(--cream)] px-2 py-1 object-contain" />
            )}
          </Link>
          <p className="mt-3 text-sm leading-6 text-[var(--cream)]/70">Presentes que transformam histórias em detalhes para guardar.</p>
        </div>
        <div>
          <h2 className="font-bold">Explorar</h2>
          <div className="mt-3 grid gap-2 text-sm text-[var(--cream)]/75">
            <Link href="/catalogo">Catálogo</Link>
            <Link href={`${anchorBase}#sobre`}>Sobre a Gueton</Link>
            <Link href="/carrinho">Carrinho</Link>
          </div>
        </div>
        <div>
          <h2 className="font-bold">Atendimento</h2>
          <div className="mt-3 grid gap-2 text-sm leading-6 text-[var(--cream)]/75">
            <p>Segunda a sexta, 9h às 18h</p>
            <p>Sábado, 9h às 12h</p>
            <a href="mailto:guetonpersonalizados@gmail.com" className="underline underline-offset-4">guetonpersonalizados@gmail.com</a>
            <a href="https://wa.me/5521966377435" target="_blank" rel="noreferrer" className="underline underline-offset-4">Falar pelo WhatsApp</a>
          </div>
        </div>
        <div>
          <h2 className="font-bold">Informações</h2>
          <div className="mt-3 grid gap-2 text-sm text-[var(--cream)]/75">
            <Link href={`${anchorBase}#sobre`}>Sobre a Gueton</Link>
            <Link href={`${anchorBase}#contato`}>Formas de pagamento</Link>
            <Link href={`${anchorBase}#contato`}>Envios e entregas</Link>
            <Link href={`${anchorBase}#contato`}>Privacidade e termos</Link>
          </div>
        </div>
        <div>
          <h2 className="font-bold">Desenvolvimento</h2>
          <p className="mt-3 text-sm leading-6 text-[var(--cream)]/75">E-commerce desenvolvido para a Gueton com foco em experiência, acessibilidade e evolução contínua.</p>
        </div>
      </div>
      <div className="mx-auto mt-10 flex max-w-6xl flex-col gap-2 border-t border-white/15 pt-5 text-xs text-[var(--cream)]/60 sm:flex-row sm:items-center sm:justify-between">
        <span>Gueton Personalizados — produtos personalizados para pessoas, empresas e instituições.</span>
        <span>
          Desenvolvimento:{" "}
          <a href="https://dgh.app.br" target="_blank" rel="noreferrer" className="font-semibold underline underline-offset-4 hover:text-white">
            dgh.app.br
          </a>
        </span>
      </div>
    </footer>
  );
}
