"use client";
import { FormEvent, useEffect, useState } from "react";

type User = { id: string; email: string; name: string | null; role: string; createdAt: string };
export default function UsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "OPERATOR" });
  const token = typeof window !== "undefined" ? window.localStorage.getItem("gueton-session-token") : null;
  const load = () => fetch("/api/admin/users", { headers: { Authorization: `Bearer ${token}` } }).then((r) => r.json()).then((b) => setUsers(b.data ?? []));
  useEffect(() => { load(); }, []);
  async function submit(event: FormEvent) {
    event.preventDefault();
    const response = await fetch("/api/admin/users", { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` }, body: JSON.stringify(form) });
    if (response.ok) { setForm({ name: "", email: "", password: "", role: "OPERATOR" }); load(); }
  }
  return <section><p className="text-sm font-bold uppercase tracking-[.2em] text-[var(--gold)]">Administração</p><h1 className="mt-2 text-4xl font-bold">Usuários</h1>
    <form onSubmit={submit} className="mt-8 grid gap-3 rounded-2xl bg-white/70 p-5 md:grid-cols-5">
      <input required placeholder="Nome" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="rounded-xl border p-3" />
      <input required type="email" placeholder="E-mail" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="rounded-xl border p-3" />
      <input required minLength={8} type="password" placeholder="Senha inicial" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="rounded-xl border p-3" />
      <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} className="rounded-xl border p-3"><option value="OPERATOR">Operador</option><option value="ADMIN">Administrador</option></select>
      <button className="rounded-xl bg-[var(--brown)] px-4 py-3 font-bold text-white">Criar usuário</button>
    </form>
    <div className="mt-6 grid gap-3">{users.map((user) => <div key={user.id} className="flex items-center justify-between rounded-xl bg-white/70 p-4"><span><strong>{user.name}</strong><br /><small>{user.email}</small></span><span className="text-sm">{user.role}</span></div>)}</div>
  </section>;
}
