"use client";

import { FormEvent, useState } from "react";

export default function NovoProduto() {
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setMessage("");
    const form = new FormData(event.currentTarget);
    const imageUrls = String(form.get("imageUrls") ?? "").split("\n").map((value) => value.trim()).filter(Boolean);
    const response = await fetch("/api/admin/products", {
      method: "POST",
      headers: { "Content-Type": "application/json", ...(typeof window !== "undefined" && localStorage.getItem("gueton-session-token") ? { Authorization: `Bearer ${localStorage.getItem("gueton-session-token")}` } : {}) },
      body: JSON.stringify({ slug: form.get("slug"), name: form.get("name"), description: form.get("description"), category: form.get("category"), section: form.get("section"), sku: form.get("sku"), priceInCents: Math.round(Number(form.get("price")) * 100), quantity: Number(form.get("quantity")), productionDays: Number(form.get("productionDays")), imageUrls }),
    });
    const payload = await response.json().catch(() => null);
    setSaving(false);
    setMessage(response.ok ? "Produto criado com sucesso." : payload?.error?.message ?? "Não foi possível criar o produto.");
    if (response.ok) event.currentTarget.reset();
  }

  return (
    <main className="mx-auto max-w-3xl px-6 py-14 sm:px-10">
      <p className="text-xs font-bold uppercase tracking-[.2em] text-[var(--gold)]">Catálogo</p>
      <h1 className="mt-2 text-3xl font-bold">Novo produto</h1>
      <p className="mt-2 text-[var(--brown-soft)]">Cadastre descrição, preço, SKU, estoque e imagens já disponíveis no storage.</p>
      <form onSubmit={submit} className="mt-8 grid gap-5 rounded-3xl bg-white p-6 shadow-sm">
        <div className="grid gap-5 sm:grid-cols-2">
          <label className="grid gap-2 text-sm font-semibold">Nome<input required name="name" className="rounded-xl border p-3 font-normal" /></label>
          <label className="grid gap-2 text-sm font-semibold">Slug<input required name="slug" className="rounded-xl border p-3 font-normal" placeholder="produto-personalizado" /></label>
          <label className="grid gap-2 text-sm font-semibold">SKU<input required name="sku" className="rounded-xl border p-3 font-normal" /></label>
          <label className="grid gap-2 text-sm font-semibold">Categoria<input required name="category" className="rounded-xl border p-3 font-normal" placeholder="Canecas e Garrafas" /></label>
          <label className="grid gap-2 text-sm font-semibold">Preço em reais<input required min="0.01" step="0.01" type="number" name="price" className="rounded-xl border p-3 font-normal" /></label>
          <label className="grid gap-2 text-sm font-semibold">Estoque inicial<input required min="0" step="1" type="number" name="quantity" className="rounded-xl border p-3 font-normal" /></label>
          <label className="grid gap-2 text-sm font-semibold">Prazo em dias<input min="0" step="1" type="number" name="productionDays" className="rounded-xl border p-3 font-normal" defaultValue="5" /></label>
          <label className="grid gap-2 text-sm font-semibold">Seção<input name="section" className="rounded-xl border p-3 font-normal" placeholder="novidades" /></label>
        </div>
        <label className="grid gap-2 text-sm font-semibold">Descrição<textarea required name="description" rows={4} className="rounded-xl border p-3 font-normal" /></label>
        <label className="grid gap-2 text-sm font-semibold">URLs das imagens<textarea name="imageUrls" rows={3} className="rounded-xl border p-3 font-normal" placeholder="/gueton/products/novos/produto.png&#10;https://storage.example/imagem-2.png" /><span className="text-xs font-normal text-[var(--brown-soft)]">Uma URL por linha. Upload binário será conectado ao storage persistente do servidor.</span></label>
        <button disabled={saving} className="rounded-full bg-[var(--brown)] px-5 py-3 font-bold text-[var(--cream)] disabled:opacity-60">{saving ? "Salvando..." : "Cadastrar produto"}</button>
        {message && <p role="status" className="text-sm text-[var(--brown-soft)]">{message}</p>}
      </form>
    </main>
  );
}
