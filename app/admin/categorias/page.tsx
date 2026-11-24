"use client";

import { FormEvent, useEffect, useState } from "react";

type Category = { id: string; name: string; slug: string };

export default function CategoriasPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [editing, setEditing] = useState<string | null>(null);

  async function load() {
    const token = localStorage.getItem("gueton-session-token");
    const response = await fetch("/api/admin/categories", { headers: token ? { Authorization: `Bearer ${token}` } : {} });
    const payload = await response.json();
    if (!response.ok) { setMessage(payload.error?.message ?? "Não foi possível carregar categorias."); return; }
    setCategories(payload.data.categories);
  }
  useEffect(() => { void load(); }, []);

  async function create(event: FormEvent) {
    event.preventDefault();
    const token = localStorage.getItem("gueton-session-token");
    const response = await fetch("/api/admin/categories", { method: "POST", headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) }, body: JSON.stringify({ name }) });
    const payload = await response.json();
    if (!response.ok) { setMessage(payload.error?.message ?? "Não foi possível cadastrar categoria."); return; }
    setName(""); setMessage("Categoria cadastrada."); await load();
  }
  async function update(id: string) {
    const value = window.prompt("Novo nome da categoria:");
    if (!value?.trim()) return;
    const token = localStorage.getItem("gueton-session-token");
    const response = await fetch(`/api/admin/categories/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) }, body: JSON.stringify({ name: value }) });
    const payload = await response.json();
    setMessage(response.ok ? "Categoria atualizada." : payload.error?.message ?? "Não foi possível editar a categoria.");
    if (response.ok) { setEditing(null); await load(); }
  }
  async function remove(id: string, name: string) {
    if (!window.confirm(`Desativar a categoria "${name}"? Produtos existentes serão preservados.`)) return;
    const token = localStorage.getItem("gueton-session-token");
    const response = await fetch(`/api/admin/categories/${id}`, { method: "DELETE", headers: token ? { Authorization: `Bearer ${token}` } : {} });
    const payload = await response.json();
    setMessage(response.ok ? "Categoria desativada." : payload.error?.message ?? "Não foi possível excluir a categoria.");
    if (response.ok) await load();
  }

  return <main className="mx-auto max-w-2xl px-6 py-14"><p className="text-xs font-bold uppercase tracking-[.2em] text-[var(--gold)]">Catálogo</p><h1 className="mt-2 text-3xl font-bold">Categorias</h1><p className="mt-2 text-[var(--brown-soft)]">Cadastre, edite ou desative as opções usadas nos produtos.</p><form onSubmit={create} className="mt-8 flex gap-3"><input required value={name} onChange={(event) => setName(event.target.value)} placeholder="Nome da categoria" className="min-w-0 flex-1 rounded-xl border p-3" /><button className="rounded-full bg-[var(--brown)] px-5 py-3 font-bold text-[var(--cream)]">Cadastrar</button></form>{message && <p className="mt-4 text-sm">{message}</p>}<ul className="mt-8 divide-y rounded-xl bg-white">{categories.map((category) => <li key={category.id} className="flex items-center gap-3 p-4"><span className="flex-1"><strong>{category.name}</strong><small className="ml-2 text-[var(--brown-soft)]">{category.slug}</small></span><button onClick={() => { setEditing(category.id); void update(category.id); }} className="text-sm underline">Editar</button><button onClick={() => void remove(category.id, category.name)} className="text-sm text-red-700 underline">Excluir</button></li>)}</ul></main>;
}
