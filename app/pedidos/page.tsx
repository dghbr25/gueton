import Link from "next/link";
import { Header } from "@/components/Header";

export const metadata = {
  title: "Meus pedidos | Gueton",
  description: "Acompanhe seus pedidos Gueton.",
};

export default function PedidosPage() {
  return (
    <>
      <Header />
      <main className="mx-auto min-h-[55vh] max-w-3xl px-6 py-16 sm:px-10">
        <p className="text-sm font-bold uppercase tracking-[0.2em] text-[var(--gold)]">Área do cliente</p>
        <h1 className="mt-4 text-4xl font-bold">Meus pedidos</h1>
        <div className="mt-8 rounded-3xl border border-[var(--brown)]/10 bg-white/50 p-8">
          <p className="text-lg font-semibold">Você ainda não tem pedidos para exibir.</p>
          <p className="mt-3 leading-7 text-[var(--brown-soft)]">
            O histórico será conectado à sua conta quando autenticação e pedidos reais estiverem disponíveis.
          </p>
          <Link href="/catalogo" className="mt-6 inline-block rounded-full bg-[var(--brown)] px-6 py-3 font-bold text-[var(--cream)]">
            Explorar produtos
          </Link>
        </div>
      </main>
    </>
  );
}
