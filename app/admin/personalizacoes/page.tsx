"use client";
import { useEffect, useState } from "react";

type FileRecord = { id: string; fileName: string; url: string; status: string; order: { publicNumber: string; customer: { name: string; email: string } } };
const statusLabels: Record<string, string> = { UPLOADED: "Enviado", UNDER_REVIEW: "Em análise", APPROVED: "Aprovado", REJECTED: "Rejeitado" };
export default function Personalizacoes() {
  const [files, setFiles] = useState<FileRecord[]>([]);
  const [message, setMessage] = useState("Carregando arquivos...");
  async function load() {
    const token = localStorage.getItem("gueton-session-token");
    const response = await fetch("/api/admin/customizations", { headers: { Authorization: `Bearer ${token ?? ""}` } });
    const body = await response.json(); if (!response.ok) return setMessage(body.error?.message ?? "Não foi possível carregar.");
    setFiles(body.data.files); setMessage(body.data.files.length ? "" : "Nenhum arquivo registrado.");
  }
  useEffect(() => { const timer = window.setTimeout(() => void load(), 0); return () => window.clearTimeout(timer); }, []);
  async function review(id: string, status: "APPROVED" | "REJECTED") {
    const token = localStorage.getItem("gueton-session-token");
    await fetch("/api/admin/customizations", { method: "PATCH", headers: { Authorization: `Bearer ${token ?? ""}`, "Content-Type": "application/json" }, body: JSON.stringify({ id, status }) });
    void load();
  }
  return <><header className="mb-7"><p className="mb-2 text-xs font-bold uppercase tracking-[.2em] text-[var(--gold)]">Operação</p><h1 className="text-3xl font-bold">Personalizações</h1><p className="mt-2 text-[var(--brown-soft)]">Revise arquivos sem armazenar binários no banco.</p></header>{message && <p className="mb-5 rounded-xl border p-4 text-sm">{message}</p>}<div className="rounded-xl bg-white shadow-sm">{files.map((file) => <div className="flex flex-wrap items-center gap-3 border-b p-5 last:border-0" key={file.id}><span className="flex-1"><strong>{file.fileName}</strong><br /><small>{file.order.publicNumber} · {file.order.customer.name}</small></span><a className="underline" href={file.url} target="_blank" rel="noreferrer">Abrir</a><span>{statusLabels[file.status] ?? file.status}</span>{file.status !== "APPROVED" && <button className="rounded border px-3 py-1 text-xs" onClick={() => review(file.id, "APPROVED")}>Aprovar</button>}{file.status !== "REJECTED" && <button className="rounded border px-3 py-1 text-xs" onClick={() => review(file.id, "REJECTED")}>Rejeitar</button>}</div>)}</div></>;
}
