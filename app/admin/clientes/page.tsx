"use client";

import { FormEvent, useEffect, useState } from "react";

type Customer = { id: string; name: string; email: string; phone: string | null; isActive: boolean; orderCount: number };

export default function Clientes() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [message, setMessage] = useState("Carregando clientes...");
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "" });
  const [saving, setSaving] = useState(false);

  async function load() {
    const token = localStorage.getItem("gueton-session-token");
    if (!token) { setMessage("Entre com uma conta de operador para administrar clientes."); return; }
    const response = await fetch("/api/admin/customers", { headers: { Authorization: `Bearer ${token}` } });
    const body = await response.json();
    if (!response.ok) { setMessage(body.error?.message || "Não foi possível carregar clientes."); return; }
    setCustomers(body.data.customers); setMessage(body.data.customers.length ? "" : "Nenhum cliente cadastrado.");
  }
  useEffect(() => { const timer = window.setTimeout(() => void load(), 0); return () => window.clearTimeout(timer); }, []);
  async function create(event: FormEvent) {
    event.preventDefault(); setSaving(true);
    const token = localStorage.getItem("gueton-session-token");
    const response = await fetch("/api/admin/customers", { method: "POST", headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" }, body: JSON.stringify(form) });
    const body = await response.json(); setSaving(false);
    if (!response.ok) { setMessage(body.error?.message || "Não foi possível cadastrar cliente."); return; }
    setForm({ name: "", email: "", phone: "", password: "" }); await load();
  }
  async function toggle(customer: Customer) {
    const token = localStorage.getItem("gueton-session-token");
    await fetch(`/api/admin/customers/${customer.id}`, { method: customer.isActive ? "DELETE" : "PATCH", headers: { Authorization: `Bearer ${token}`, ...(customer.isActive ? {} : { "Content-Type": "application/json" }) }, body: customer.isActive ? undefined : JSON.stringify({ isActive: true }) });
    await load();
  }
  return <><header className="mb-7"><p className="mb-2 text-xs font-bold uppercase tracking-[.2em] text-[var(--gold)]">Relacionamento</p><h1 className="text-3xl font-bold">Clientes</h1><p className="mt-2 text-[var(--brown-soft)]">Clientes persistidos e controlados pela operação.</p></header><form onSubmit={create} className="mb-7 grid gap-3 rounded-xl bg-white p-5 sm:grid-cols-4"><input required placeholder="Nome" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="rounded border p-2" /><input required type="email" placeholder="E-mail" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="rounded border p-2" /><input placeholder="Telefone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="rounded border p-2" /><input minLength={8} type="password" placeholder="Senha opcional" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="rounded border p-2" /><button disabled={saving} className="rounded-full bg-[var(--brown)] px-4 py-2 text-sm font-bold text-[var(--cream)] sm:col-span-4">{saving ? "Salvando..." : "Cadastrar cliente"}</button></form>{message && <p className="mb-5 rounded-xl border border-[#c8923e]/40 bg-[#fff8e9] p-4 text-sm">{message}</p>}<div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">{customers.map((customer) => <article className="rounded-xl bg-white p-5 shadow-sm" key={customer.id}><div className="mb-4 flex h-10 w-10 items-center justify-center rounded-full bg-[#e8ddd0] font-bold">{customer.name[0]}</div><h2 className="font-bold">{customer.name}</h2><p className="mt-1 text-sm text-[var(--brown-soft)]">{customer.email}</p><p className="text-sm text-[var(--brown-soft)]">{customer.phone || "Sem telefone"}</p><div className="mt-4 flex justify-between border-t pt-3 text-xs"><span>{customer.orderCount} pedidos</span><button onClick={() => toggle(customer)} className="text-red-700 underline">{customer.isActive ? "Desativar" : "Reativar"}</button></div></article>)}</div></>;
}
