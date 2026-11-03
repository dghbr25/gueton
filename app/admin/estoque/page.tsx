"use client";

import { useEffect, useState } from "react";

type Inventory = { variantId: string; productName: string; sku: string; quantity: number; reserved: number; available: number };
export default function Estoque() {
  const [items, setItems] = useState<Inventory[]>([]);
  const [message, setMessage] = useState("Carregando estoque...");
  useEffect(() => { const timer = window.setTimeout(async () => { const token = localStorage.getItem("gueton-session-token"); if (!token) { setMessage("Entre com uma conta de operador para consultar estoque."); return; } const response = await fetch("/api/admin/inventory", { headers: { Authorization: `Bearer ${token}` } }); const body = await response.json(); if (!response.ok) { setMessage(body.error?.message || "Não foi possível carregar estoque."); return; } setItems(body.data.items); setMessage(body.data.items.length ? "" : "Nenhum item persistido."); }, 0); return () => window.clearTimeout(timer); }, []);
  return <><header className="mb-7"><p className="mb-2 text-xs font-bold uppercase tracking-[.2em] text-[var(--gold)]">Operação</p><h1 className="text-3xl font-bold">Estoque</h1><p className="mt-2 text-[var(--brown-soft)]">Disponibilidade calculada a partir do catálogo persistido.</p></header>{message && <p className="mb-5 rounded-xl border border-[#c8923e]/40 bg-[#fff8e9] p-4 text-sm">{message}</p>}<div className="overflow-x-auto rounded-xl bg-white shadow-sm"><table className="w-full min-w-[650px] text-left text-sm"><thead><tr className="border-b text-xs uppercase text-[var(--brown-soft)]"><th className="p-4">Produto</th><th className="p-4">Total</th><th className="p-4">Reservado</th><th className="p-4">Disponível</th></tr></thead><tbody>{items.map((item) => <tr className="border-b last:border-0" key={item.variantId}><td className="p-4 font-bold">{item.productName}<div className="text-xs font-normal text-[var(--brown-soft)]">{item.sku}</div></td><td className="p-4">{item.quantity}</td><td className="p-4">{item.reserved}</td><td className="p-4">{item.available}</td></tr>)}</tbody></table></div></>;
}
