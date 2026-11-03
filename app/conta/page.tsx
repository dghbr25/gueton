import Link from "next/link";
import { Header } from "@/components/Header";
import { AddressBook } from "@/components/AddressBook";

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
          Consulte seus dados e mantenha um endereço pronto para o checkout. O acesso exige uma sessão autenticada.
        </p>
        <div className="mt-8 flex flex-wrap gap-4">
          <Link href="/catalogo" className="rounded-full bg-[var(--brown)] px-6 py-3 font-bold text-[var(--cream)]">
            Ver catálogo
          </Link>
          <Link href="/pedidos" className="rounded-full border border-[var(--brown)]/25 px-6 py-3 font-bold">
            Meus pedidos
          </Link>
          <Link href="/login" className="rounded-full border border-[var(--brown)]/25 px-6 py-3 font-bold">
            Entrar
          </Link>
        </div>
        <AddressBook />
      </main>
    </>
  );
}
