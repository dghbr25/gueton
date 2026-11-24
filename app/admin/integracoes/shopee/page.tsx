"use client";

import { useEffect, useState } from "react";

type Status = { configured: boolean; missing: string[] };

export default function ShopeeIntegrationPage() {
  const [status, setStatus] = useState<Status | null>(null);
  useEffect(() => {
    const token = window.localStorage.getItem("gueton-session-token");
    fetch("/api/admin/integrations/shopee", { headers: { Authorization: `Bearer ${token}` } })
      .then((response) => response.ok ? response.json() : null)
      .then((body) => body?.data && setStatus(body.data))
      .catch(() => setStatus(null));
  }, []);
  return <section>
    <header className="mb-7"><p className="mb-2 text-xs font-bold uppercase tracking-[.2em] text-[var(--gold)]">Integrações</p><h1 className="text-3xl font-bold">Shopee</h1><p className="mt-2 text-[var(--brown-soft)]">Conexão server-side para catálogo, estoque e pedidos.</p></header>
    <div className="rounded-xl bg-white p-5 shadow-sm">
      {!status ? "Verificando configuração..." : status.configured
        ? <p className="text-green-700">Credenciais configuradas. A conexão será usada apenas no servidor.</p>
        : <><p className="text-amber-700">Shopee não configurada. Nenhuma chamada será realizada.</p><p className="mt-3 text-sm text-[var(--brown-soft)]">Variáveis ausentes: {status.missing.join(", ")}</p></>}
    </div>
  </section>;
}
