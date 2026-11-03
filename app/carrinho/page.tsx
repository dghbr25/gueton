"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Header } from "@/components/Header";
import { formatPrice } from "@/lib/products";

type CartItem = { variantId: string; quantity: number; name: string; variantName: string; unitPrice: number };
type Cart = { cartId: string | null; items: CartItem[] };

export default function Cart() {
  const [cart, setCart] = useState<Cart | null>(null);
  const [message, setMessage] = useState("Carregando carrinho...");
  const [busy, setBusy] = useState("");

  async function loadCart() {
    const token = window.localStorage.getItem("gueton-session-token");
    if (!token) {
      setMessage("Entre na sua conta para consultar o carrinho persistido.");
      return;
    }
    const response = await fetch("/api/cart/items", { headers: { Authorization: `Bearer ${token}` } });
    const body = await response.json();
    if (!response.ok) {
      setMessage(body.error?.message || "Não foi possível carregar o carrinho.");
      return;
    }
    setCart(body.data);
    setMessage(body.data.items.length ? "" : "Seu carrinho está vazio.");
  }

  useEffect(() => {
    const timer = window.setTimeout(() => void loadCart(), 0);
    return () => window.clearTimeout(timer);
  }, []);

  async function update(item: CartItem, quantity: number) {
    const token = window.localStorage.getItem("gueton-session-token");
    if (!token) return;
    setBusy(item.variantId);
    const response = await fetch("/api/cart/items", {
      method: "PUT",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({ variantId: item.variantId, quantity }),
    });
    const body = await response.json();
    setBusy("");
    if (!response.ok) {
      setMessage(body.error?.message || "Não foi possível atualizar o item.");
      return;
    }
    setCart(body.data);
  }

  async function remove(item: CartItem) {
    const token = window.localStorage.getItem("gueton-session-token");
    if (!token) return;
    setBusy(item.variantId);
    await fetch("/api/cart/items", {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({ variantId: item.variantId }),
    });
    setBusy("");
    await loadCart();
  }

  const total = cart?.items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0) || 0;

  return (
    <>
      <Header showHero={false} />
      <main className="mx-auto max-w-3xl px-6 py-14 sm:px-10">
        <p className="text-sm font-bold uppercase tracking-[.2em] text-[var(--gold)]">Carrinho</p>
        <h1 className="mt-3 text-4xl font-bold">Seu carrinho</h1>
        {message && <div className="mt-6 rounded-2xl border border-[var(--gold)]/40 bg-[#fff8e9] p-5 text-sm">{message}</div>}
        {cart?.items.length ? (
          <div className="mt-8 rounded-3xl border border-[var(--brown)]/10 bg-white/60 p-6">
            <div className="grid gap-4">
              {cart.items.map((item) => <div key={item.variantId} className="flex flex-col gap-3 border-b border-[var(--brown)]/10 pb-4 sm:flex-row sm:items-center sm:justify-between"><div><h2 className="font-bold">{item.name}</h2><p className="text-sm text-[var(--brown-soft)]">{item.variantName} · {formatPrice(item.unitPrice)}</p></div><div className="flex items-center gap-2"><button type="button" disabled={busy === item.variantId || item.quantity <= 1} onClick={() => update(item, item.quantity - 1)} className="rounded-full border px-3 py-1 disabled:opacity-40">−</button><span className="w-6 text-center">{item.quantity}</span><button type="button" disabled={busy === item.variantId} onClick={() => update(item, item.quantity + 1)} className="rounded-full border px-3 py-1 disabled:opacity-40">+</button><button type="button" disabled={busy === item.variantId} onClick={() => remove(item)} className="ml-3 text-sm text-red-700 underline disabled:opacity-40">Remover</button></div></div>)}
            </div>
            <div className="mt-6 flex justify-between border-t pt-5 text-lg font-bold"><span>Total estimado</span><span>{formatPrice(total)}</span></div>
            <Link href="/checkout" className="mt-6 block rounded-full bg-[var(--brown)] px-6 py-3 text-center text-sm font-bold text-[var(--cream)]">Continuar para checkout</Link>
          </div>
        ) : <Link href="/catalogo" className="mt-8 inline-block rounded-full bg-[var(--brown)] px-6 py-3 font-bold text-[var(--cream)]">Explorar catálogo</Link>}
      </main>
    </>
  );
}
