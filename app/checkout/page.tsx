"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Header } from "@/components/Header";
import { formatPrice } from "@/lib/products";

type Cart = {
  cartId: string | null;
  items: Array<{
    cartItemId: string;
    variantId: string;
    quantity: number;
    name: string;
    variantName: string;
    unitPrice: number;
    customization?: { selections?: Array<{ id: string; label: string; value: string }> };
  }>;
};

type Address = {
  id: string;
  label: string | null;
  recipient: string;
  line1: string;
  number: string;
  city: string;
  state: string;
  postalCode: string;
};

export default function Checkout() {
  const [cart, setCart] = useState<Cart | null>(null);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [addressId, setAddressId] = useState("");
  const [message, setMessage] = useState("Carregando checkout...");
  const [loading, setLoading] = useState(false);
  const [orderNumber, setOrderNumber] = useState("");

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const token = window.localStorage.getItem("gueton-session-token");
      if (!token) {
        setMessage("Entre na sua conta para continuar o checkout.");
        return;
      }
      Promise.all([
        fetch("/api/cart/items", { headers: { Authorization: `Bearer ${token}` } }),
        fetch("/api/customer/addresses", { headers: { Authorization: `Bearer ${token}` } }),
      ])
        .then(async ([cartResponse, addressResponse]) => {
          const cartBody = await cartResponse.json();
          const addressBody = await addressResponse.json();
          if (!cartResponse.ok || !addressResponse.ok) {
            setMessage(cartBody.error?.message || addressBody.error?.message || "Não foi possível carregar o checkout.");
            return;
          }
          setCart(cartBody.data);
          setAddresses(addressBody.data.addresses);
          setAddressId(addressBody.data.addresses[0]?.id || "");
          setMessage("");
        })
        .catch(() => setMessage("Não foi possível carregar o checkout."));
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  async function createOrder() {
    const token = window.localStorage.getItem("gueton-session-token");
    if (!token || !cart?.cartId || !addressId) {
      setMessage("Selecione um endereço e tenha um carrinho persistido para continuar.");
      return;
    }
    setLoading(true);
    setMessage("");
    const response = await fetch("/api/checkout/orders", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
        "Idempotency-Key": crypto.randomUUID(),
      },
      body: JSON.stringify({
        cartId: cart.cartId,
        addressId,
        items: cart.items.map(({ cartItemId, variantId, quantity }) => ({ cartItemId, variantId, quantity })),
      }),
    });
    const body = await response.json();
    setLoading(false);
    if (!response.ok) {
      setMessage(body.error?.message || "Não foi possível criar o pedido.");
      return;
    }
    setOrderNumber(body.data.publicNumber);
  }

  const subtotal = cart?.items.reduce((total, item) => total + item.unitPrice * item.quantity, 0) || 0;

  return (
    <>
      <Header showHero={false} />
      <main className="mx-auto max-w-3xl px-6 py-14 sm:px-10">
        <p className="text-sm font-bold uppercase tracking-[.2em] text-[var(--gold)]">Checkout</p>
        <h1 className="mt-3 text-4xl font-bold">Finalizar pedido</h1>
        {message && <div className="mt-6 rounded-2xl border border-[var(--gold)]/40 bg-[#fff8e9] p-5 text-sm">{message}</div>}
        {orderNumber ? (
          <div className="mt-8 rounded-3xl border border-green-700/20 bg-green-50 p-6">
            <h2 className="text-xl font-bold">Pedido criado</h2>
            <p className="mt-2">Seu número de pedido é <strong>{orderNumber}</strong>.</p>
            <p className="mt-2 text-sm">O pagamento ainda será confirmado por uma integração de gateway.</p>
            <Link href="/pedidos" className="mt-5 inline-block rounded-full bg-[var(--brown)] px-5 py-3 text-sm font-bold text-[var(--cream)]">Acompanhar pedido</Link>
          </div>
        ) : cart?.items.length ? (
          <div className="mt-8 grid gap-6">
            <section className="rounded-3xl border border-[var(--brown)]/10 bg-white/60 p-6">
              <h2 className="text-xl font-bold">Itens do pedido</h2>
              <div className="mt-4 grid gap-4">
                {cart.items.map((item) => (
                  <div key={item.cartItemId} className="flex justify-between gap-4 border-b border-[var(--brown)]/10 pb-3 text-sm last:border-0">
                    <div>
                      <p>{item.name} · {item.variantName} × {item.quantity}</p>
                      {item.customization?.selections?.map((selection) => <p key={selection.id} className="mt-1 text-xs text-[var(--brown-soft)]">{selection.label}: {selection.value}</p>)}
                    </div>
                    <strong className="shrink-0">{formatPrice(item.unitPrice * item.quantity)}</strong>
                  </div>
                ))}
              </div>
              <div className="mt-5 flex justify-between border-t pt-4 font-bold"><span>Subtotal</span><span>{formatPrice(subtotal)}</span></div>
            </section>
            <section className="rounded-3xl border border-[var(--brown)]/10 bg-white/60 p-6">
              <h2 className="text-xl font-bold">Endereço de entrega</h2>
              {addresses.length ? <select value={addressId} onChange={(event) => setAddressId(event.target.value)} className="mt-4 w-full rounded-xl border border-[var(--brown)]/20 bg-white p-3">{addresses.map((address) => <option key={address.id} value={address.id}>{address.label || "Endereço"} — {address.recipient}, {address.line1}, {address.number} — {address.city}/{address.state}</option>)}</select> : <p className="mt-3 text-sm text-[var(--brown-soft)]">Cadastre um endereço na sua conta antes de finalizar.</p>}
            </section>
            <button type="button" onClick={createOrder} disabled={loading || !addressId} className="rounded-full bg-[var(--brown)] px-6 py-3 font-bold text-[var(--cream)] disabled:opacity-50">{loading ? "Criando pedido..." : "Criar pedido"}</button>
            <p className="text-xs text-[var(--brown-soft)]">O pagamento será confirmado somente quando o gateway estiver conectado. Nenhum dado de cartão é armazenado.</p>
          </div>
        ) : (
          <Link href="/catalogo" className="mt-8 inline-block rounded-full bg-[var(--brown)] px-6 py-3 font-bold text-[var(--cream)]">Voltar ao catálogo</Link>
        )}
      </main>
    </>
  );
}
