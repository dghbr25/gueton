"use client";

import { useEffect, useState } from "react";

type ArtworkStatus = "UPLOADED" | "UNDER_REVIEW" | "APPROVED" | "REJECTED";
type Artwork = {
  id: string;
  orderNumber: string;
  customerName: string;
  productName: string;
  fileName: string;
  url: string;
  version: number;
  status: ArtworkStatus;
  uploadedAt: string;
  approvedBy: string | null;
  approvedAt: string | null;
};

const statusLabels: Record<ArtworkStatus, string> = {
  UPLOADED: "Recebida",
  UNDER_REVIEW: "Em análise",
  APPROVED: "Aprovada",
  REJECTED: "Rejeitada",
};

export default function Artes() {
  const [artworks, setArtworks] = useState<Artwork[]>([]);
  const [message, setMessage] = useState("Carregando artes...");
  const [busy, setBusy] = useState("");

  async function load() {
    const token = localStorage.getItem("gueton-session-token");
    if (!token) {
      setMessage("Entre com uma conta de operador para consultar as artes.");
      return;
    }
    const response = await fetch("/api/admin/artworks", { headers: { Authorization: `Bearer ${token}` } });
    const body = await response.json();
    if (!response.ok) {
      setMessage(body.error?.message || "Não foi possível carregar as artes.");
      return;
    }
    setArtworks(body.data);
    setMessage(body.data.length ? "" : "Nenhum arquivo de arte está vinculado a pedidos. O envio seguro de arquivos precisa de um serviço de armazenamento configurado.");
  }

  useEffect(() => {
    const timer = window.setTimeout(() => void load(), 0);
    return () => window.clearTimeout(timer);
  }, []);

  async function updateStatus(artwork: Artwork, status: ArtworkStatus) {
    const token = localStorage.getItem("gueton-session-token");
    if (!token) {
      setMessage("Entre com uma conta de operador para atualizar as artes.");
      return;
    }
    setBusy(artwork.id);
    const response = await fetch(`/api/admin/artworks/${artwork.id}`, {
      method: "PATCH",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    const body = await response.json();
    setBusy("");
    if (!response.ok) {
      setMessage(body.error?.message || "Não foi possível atualizar o status da arte.");
      return;
    }
    await load();
  }

  return (
    <>
      <header className="mb-7">
        <p className="mb-2 text-xs font-bold uppercase tracking-[.2em] text-[var(--gold)]">Produção</p>
        <h1 className="text-3xl font-bold">Controle de artes</h1>
        <p className="mt-2 text-[var(--brown-soft)]">Revise arquivos de personalização, acompanhe versões e registre a aprovação.</p>
      </header>
      {message && <p role="status" className="mb-5 rounded-xl border border-[#c8923e]/40 bg-[#fff8e9] p-4 text-sm">{message}</p>}
      <div className="grid gap-4">
        {artworks.map((artwork) => (
          <article key={artwork.id} className="rounded-2xl bg-white p-5 shadow-sm">
            <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[var(--gold)]">{artwork.orderNumber} · Versão {artwork.version}</p>
                <h2 className="mt-2 text-lg font-bold">{artwork.productName}</h2>
                <p className="mt-1 text-sm text-[var(--brown-soft)]">{artwork.customerName} · {artwork.fileName}</p>
                <p className="mt-1 text-xs text-[var(--brown-soft)]">Recebida em {new Date(artwork.uploadedAt).toLocaleString("pt-BR")}</p>
                {artwork.approvedBy && artwork.approvedAt && <p className="mt-2 text-xs text-green-800">Aprovada por {artwork.approvedBy} em {new Date(artwork.approvedAt).toLocaleString("pt-BR")}</p>}
                <a href={artwork.url} target="_blank" rel="noreferrer" className="mt-3 inline-block text-sm font-semibold underline underline-offset-4">Abrir arquivo</a>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-[#f7ead8] px-3 py-1 text-xs font-bold">{statusLabels[artwork.status]}</span>
                {artwork.status !== "APPROVED" && <button type="button" disabled={busy === artwork.id} onClick={() => void updateStatus(artwork, "APPROVED")} className="rounded-full bg-green-700 px-4 py-2 text-xs font-bold text-white disabled:opacity-50">Aprovar</button>}
                {artwork.status !== "UNDER_REVIEW" && artwork.status !== "APPROVED" && <button type="button" disabled={busy === artwork.id} onClick={() => void updateStatus(artwork, "UNDER_REVIEW")} className="rounded-full border border-[var(--brown)]/20 px-4 py-2 text-xs font-bold disabled:opacity-50">Em análise</button>}
                {artwork.status !== "REJECTED" && <button type="button" disabled={busy === artwork.id} onClick={() => void updateStatus(artwork, "REJECTED")} className="rounded-full border border-red-700/30 px-4 py-2 text-xs font-bold text-red-800 disabled:opacity-50">Rejeitar</button>}
              </div>
            </div>
          </article>
        ))}
      </div>
    </>
  );
}
