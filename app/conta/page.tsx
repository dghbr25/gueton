import Link from "next/link";
import { Header } from "@/components/Header";

export const metadata = {
  title: "Minha conta | Gueton",
  description: "Acesse sua conta Gueton.",
};

export default function ContaPage() {
  return (
    <>
      <Header />
      <main className="mx-auto min-h-[55vh] max-w-3xl px-6 py-16 sm:px-10">
        <p className="text-sm font-bold uppercase tracking-[0.2em] text-[var(--gold)]">Área do cliente</p>
        <h1 className="mt-4 text-4xl font-bold">Minha conta</h1>
        <p className="mt-5 max-w-xl text-lg leading-8 text-[var(--brown-soft)]">
          O acesso à conta será liberado quando a autenticação estiver conectada. Por enquanto, você pode conhecer
          nosso catálogo e falar diretamente com a Gueton.
        </p>
        <div className="mt-8 flex flex-wrap gap-4">
          <Link href="/catalogo" className="rounded-full bg-[var(--brown)] px-6 py-3 font-bold text-[var(--cream)]">
            Ver catálogo
          </Link>
          <Link href="/pedidos" className="rounded-full border border-[var(--brown)]/25 px-6 py-3 font-bold">
            Meus pedidos
          </Link>
        </div>
      </main>
    </>
  );
}
