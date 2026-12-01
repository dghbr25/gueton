"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";

type Address = {
  id: string;
  label: string | null;
  recipient: string;
  line1: string;
  line2: string | null;
  number: string;
  district: string;
  city: string;
  state: string;
  postalCode: string;
};

const emptyForm = { label: "", recipient: "", line1: "", line2: "", number: "", district: "", city: "", state: "", postalCode: "" };
const fieldLabels: Record<keyof typeof emptyForm, string> = {
  label: "Apelido",
  recipient: "Destinatário",
  line1: "Endereço",
  line2: "Complemento",
  number: "Número",
  district: "Bairro",
  city: "Cidade",
  state: "UF",
  postalCode: "CEP",
};

export function AddressBook() {
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [form, setForm] = useState(emptyForm);
  const [message, setMessage] = useState("Carregando endereços...");
  const [saving, setSaving] = useState(false);

  const loadAddresses = useCallback(async () => {
    const sessionToken = window.localStorage.getItem("gueton-session-token");
    if (!sessionToken) {
      setMessage("Entre na sua conta para consultar e cadastrar endereços.");
      return;
    }
    const response = await fetch("/api/customer/addresses", { headers: { Authorization: `Bearer ${sessionToken}` } });
    const body = await response.json();
    if (!response.ok) {
      setMessage(body.error?.message || "Não foi possível carregar seus endereços.");
      return;
    }
    setAddresses(body.data.addresses);
    setMessage(body.data.addresses.length ? "" : "Você ainda não cadastrou um endereço.");
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => void loadAddresses(), 0);
    return () => window.clearTimeout(timer);
  }, [loadAddresses]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const sessionToken = window.localStorage.getItem("gueton-session-token");
    if (!sessionToken) {
      setMessage("Entre na sua conta antes de cadastrar um endereço.");
      return;
    }
    setSaving(true);
    setMessage("");
    const response = await fetch("/api/customer/addresses", {
      method: "POST",
      headers: { Authorization: `Bearer ${sessionToken}`, "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const body = await response.json();
    setSaving(false);
    if (!response.ok) {
      setMessage(body.error?.message || "Não foi possível salvar o endereço.");
      return;
    }
    setAddresses((current) => [body.data.address, ...current]);
    setForm(emptyForm);
    setMessage("Endereço salvo.");
  }

  return (
    <section className="mt-10 rounded-3xl border border-[var(--brown)]/10 bg-white/60 p-6">
      <h2 className="text-2xl font-bold">Meus endereços</h2>
      {message && <p className="mt-3 text-sm text-[var(--brown-soft)]">{message}</p>}
      {addresses.length > 0 && <div className="mt-5 grid gap-3">{addresses.map((address) => <address key={address.id} className="not-italic rounded-2xl border border-[var(--brown)]/10 p-4 text-sm leading-6"><strong>{address.label || "Endereço"}</strong><br />{address.recipient} — {address.line1}, {address.number}{address.line2 ? `, ${address.line2}` : ""}<br />{address.district}, {address.city}/{address.state} — {address.postalCode}</address>)}</div>}
      <form onSubmit={submit} className="mt-6 grid gap-3 sm:grid-cols-2">
        {Object.entries(form).map(([field, value]) => <label key={field} className={field === "line1" || field === "line2" ? "sm:col-span-2" : ""}><span className="text-xs font-bold uppercase tracking-wide text-[var(--brown-soft)]">{fieldLabels[field as keyof typeof emptyForm]}</span><input required={!["label", "line2"].includes(field)} value={value} onChange={(event) => setForm((current) => ({ ...current, [field]: event.target.value }))} className="mt-1 w-full rounded-xl border border-[var(--brown)]/20 bg-white px-3 py-2" /></label>)}
        <button disabled={saving} className="rounded-full bg-[var(--brown)] px-5 py-3 text-sm font-bold text-[var(--cream)] disabled:opacity-50">{saving ? "Salvando..." : "Salvar endereço"}</button>
      </form>
    </section>
  );
}
