"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type Product = { id: string; slug: string; name: string; description: string; category: string; status: string; productionDays: number | null; variants: Array<{ priceInCents: number; quantity: number; sku: string }> };

export default function Produtos() {
  const [products, setProducts] = useState<Product[]>([]);
  const [message, setMessage] = useState("Carregando produtos...");
  const [editing, setEditing] = useState<string | null>(null);

  async function load() {
    const token = localStorage.getItem("gueton-session-token");
    if (!token) { setMessage("Entre com uma conta de operador para administrar produtos."); return; }
    const response = await fetch("/api/admin/products", { headers: { Authorization: `Bearer ${token}` } });
    const body = await response.json();
    if (!response.ok) { setMessage(body.error?.message || "Não foi possível carregar produtos."); return; }
    setProducts(body.data);
    setMessage(body.data.length ? "" : "Nenhum produto persistido.");
  }
  useEffect(() => { const timer = window.setTimeout(() => void load(), 0); return () => window.clearTimeout(timer); }, []);

  async function update(id: string, data: Record<string, unknown>) {
    const token = localStorage.getItem("gueton-session-token");
    const response = await fetch(`/api/admin/products/${id}`, { method: "PATCH", headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" }, body: JSON.stringify(data) });
    const body = await response.json();
    if (!response.ok) { setMessage(body.error?.message || "Não foi possível atualizar o produto."); return; }
    setEditing(null); await load();
  }
  async function discontinue(id: string) {
    if (!window.confirm("Descontinuar este produto? O histórico de pedidos será preservado.")) return;
    const token = localStorage.getItem("gueton-session-token");
    const response = await fetch(`/api/admin/products/${id}`, { method: "DELETE", headers: { Authorization: `Bearer ${token}` } });
    const body = await response.json();
    if (!response.ok) { setMessage(body.error?.message || "Não foi possível descontinuar o produto."); return; }
    await load();
  }

  return <><header className="mb-7"><p className="mb-2 text-xs font-bold uppercase tracking-[.2em] text-[var(--gold)]">Catálogo</p><h1 className="text-3xl font-bold">Produtos</h1><p className="mt-2 text-[var(--brown-soft)]">Catálogo persistido e disponibilidade real.</p></header><div className="mb-5 flex justify-between"><span className="text-sm text-[var(--brown-soft)]">{products.length} produtos</span><Link href="/admin/produtos/novo" className="rounded-full bg-[var(--brown)] px-4 py-2 text-sm font-bold text-[var(--cream)]">Novo produto</Link></div>{message && <p className="mb-5 rounded-xl border border-[#c8923e]/40 bg-[#fff8e9] p-4 text-sm">{message}</p>}<div className="overflow-x-auto rounded-xl bg-white shadow-sm"><table className="w-full min-w-[800px] text-left text-sm"><thead><tr className="border-b text-xs uppercase text-[var(--brown-soft)]"><th className="p-4">Produto</th><th className="p-4">Categoria</th><th className="p-4">Preço</th><th className="p-4">Estoque</th><th className="p-4">Status</th><th className="p-4">Ações</th></tr></thead><tbody>{products.map((product) => <tr className="border-b last:border-0" key={product.id}><td className="p-4"><strong>{product.name}</strong><div className="text-xs text-[var(--brown-soft)]">{product.variants[0]?.sku || product.slug}</div></td><td className="p-4">{product.category}</td><td className="p-4">R$ {((product.variants[0]?.priceInCents || 0) / 100).toFixed(2).replace(".", ",")}</td><td className="p-4">{product.variants[0]?.quantity ?? 0}</td><td className="p-4">{product.status}</td><td className="p-4">{editing === product.id ? <div className="flex gap-2"><input id={`name-${product.id}`} defaultValue={product.name} className="w-36 rounded border p-2" /><button onClick={() => update(product.id, { name: (document.getElementById(`name-${product.id}`) as HTMLInputElement).value })} className="text-green-700 underline">Salvar</button><button onClick={() => setEditing(null)} className="underline">Cancelar</button></div> : <div className="flex gap-3"><button onClick={() => setEditing(product.id)} className="underline">Editar</button>{product.status !== "DISCONTINUED" && <button onClick={() => discontinue(product.id)} className="text-red-700 underline">Descontinuar</button>}</div>}</td></tr>)}</tbody></table></div></>;
}
