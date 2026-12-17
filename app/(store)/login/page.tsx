"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { Header } from "@/components/Header";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setMessage("");
    const response = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    const body = await response.json();
    setLoading(false);
    if (!response.ok) {
      setMessage(body.error?.message || "Não foi possível entrar.");
      return;
    }
    window.localStorage.setItem("gueton-session-token", body.data.token);
    router.push(["ADMIN", "OPERATOR"].includes(body.data.user.role) ? "/admin" : "/conta");
  }

  return (
    <>
      <Header showHero={false} />
      <main className="mx-auto min-h-[55vh] max-w-md px-6 py-16 sm:px-10">
        <p className="text-sm font-bold uppercase tracking-[0.2em] text-[var(--gold)]">Área do cliente</p>
        <h1 className="mt-4 text-4xl font-bold">Entrar</h1>
        <form onSubmit={submit} className="mt-8 grid gap-4 rounded-3xl border border-[var(--brown)]/10 bg-white/60 p-6">
          <label className="grid gap-1 text-sm font-semibold">E-mail<input required type="email" value={email} onChange={(event) => setEmail(event.target.value)} className="rounded-xl border p-3 font-normal" /></label>
          <label className="grid gap-1 text-sm font-semibold">Senha<input required minLength={8} type="password" value={password} onChange={(event) => setPassword(event.target.value)} className="rounded-xl border p-3 font-normal" /></label>
          {message && <p role="alert" className="text-sm text-red-700">{message}</p>}
          <button disabled={loading} className="rounded-full bg-[var(--brown)] px-5 py-3 font-bold text-[var(--cream)] disabled:opacity-50">{loading ? "Entrando..." : "Entrar"}</button>
          <Link href="/catalogo" className="text-center text-sm underline underline-offset-4">Continuar navegando</Link>
        </form>
      </main>
    </>
  );
}
