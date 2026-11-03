"use client";

import { useEffect, useState } from "react";

type Order = { id: string; publicNumber: string; customerName: string; customerEmail: string; status: string; totalInCents: number; itemCount: number; paymentStatus: string };
export default function Pedidos() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [message, setMessage] = useState("Carregando pedidos...");
  useEffect(() => { const timer = window.setTimeout(async () => { const token = localStorage.getItem("gueton-session-token"); if (!token) { setMessage("Entre com uma conta de operador para consultar pedidos."); return; } const response = await fetch("/api/admin/orders", { headers: { Authorization: `Bearer ${token}` } }); const body = await response.json(); if (!response.ok) { setMessage(body.error?.message || "Não foi possível carregar pedidos."); return; } setOrders(body.data.orders); setMessage(body.data.orders.length ? "" : "Nenhum pedido persistido."); }, 0); return () => window.clearTimeout(timer); }, []);
  return <><header className="mb-7"><p className="mb-2 text-xs font-bold uppercase tracking-[.2em] text-[var(--gold)]">Operação</p><h1 className="text-3xl font-bold">Pedidos</h1><p className="mt-2 text-[var(--brown-soft)]">Pedidos persistidos e seus pagamentos.</p></header>{message && <p className="mb-5 rounded-xl border border-[#c8923e]/40 bg-[#fff8e9] p-4 text-sm">{message}</p>}<div className="rounded-xl bg-white shadow-sm">{orders.map((order) => <div className="flex flex-col gap-2 border-b p-5 last:border-0 sm:flex-row sm:items-center" key={order.id}><strong className="w-28">{order.publicNumber}</strong><span className="sm:w-48">{order.customerName}</span><span className="flex-1 text-sm text-[var(--brown-soft)]">{order.itemCount} itens · pagamento {order.paymentStatus}</span><strong>R$ {(order.totalInCents / 100).toFixed(2).replace(".", ",")}</strong><span className="w-fit rounded-full bg-[#e8f0ee] px-3 py-1 text-xs">{order.status}</span></div>)}</div></>;
}
