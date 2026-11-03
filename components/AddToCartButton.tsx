"use client";

import Link from "next/link";
import { useState } from "react";

export function AddToCartButton({ slug }: { slug: string }) {
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  async function add() {
    const token = window.localStorage.getItem("gueton-session-token");
    if (!token) {
      setMessage("Entre na sua conta para adicionar produtos ao carrinho.");
      return;
    }
    setSaving(true);
    setMessage("");
    const productResponse = await fetch(`/api/products/${encodeURIComponent(slug)}`);
    const productBody = await productResponse.json();
    const variant = productBody.data?.variants?.find((item: { availableQuantity: number }) => item.availableQuantity > 0);
    if (!productResponse.ok || !variant) {
      setSaving(false);
      setMessage(productBody.error?.message || "Este produto não está disponível no catálogo persistido.");
      return;
    }
    const response = await fetch("/api/cart/items", {
      method: "PUT",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({ variantId: variant.id, quantity: 1 }),
    });
    const body = await response.json();
    setSaving(false);
    if (!response.ok) {
      setMessage(body.error?.message || "Não foi possível adicionar o produto.");
      return;
    }
    setMessage("Produto adicionado ao carrinho.");
  }

  return (
    <div>
      <button type="button" onClick={add} disabled={saving} className="mt-8 rounded-full bg-[var(--brown)] px-7 py-4 text-sm font-bold text-[var(--cream)] disabled:opacity-50">
        {saving ? "Adicionando..." : "Adicionar ao carrinho"}
      </button>
      {message && <p className="mt-3 text-sm text-[var(--brown-soft)]">{message} {message.includes("Entre") && <Link href="/login" className="underline">Entrar</Link>}</p>}
    </div>
  );
}
