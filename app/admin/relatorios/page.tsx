"use client";
import { useEffect, useState } from "react";

type Report = { sales: { orders: number; revenue: number }; orders: Record<string, number>; inventory: { variants: number; quantity: number; reserved: number }; production: Record<string, number>; integrations: { auditEntries: number; syncJobs: Record<string, number>; webhooks: Record<string, number>; notifications: Record<string, number> } };
export default function ReportsPage() {
  const [report, setReport] = useState<Report | null>(null);
  const [error, setError] = useState(false);
  useEffect(() => { const token = localStorage.getItem("gueton-session-token"); fetch("/api/admin/reports?days=30", { headers: { Authorization: `Bearer ${token ?? ""}` } }).then((r) => r.ok ? r.json() : null).then((body) => body?.data ? setReport(body.data) : setError(true)).catch(() => setError(true)); }, []);
  if (error) return <p className="rounded-xl bg-white p-6">Não foi possível carregar os relatórios.</p>;
  if (!report) return <p>Carregando relatórios...</p>;
  const cards = [["Vendas (30 dias)", `R$ ${report.sales.revenue.toFixed(2).replace(".", ",")}`], ["Pedidos", String(report.sales.orders)], ["Itens em estoque", String(report.inventory.quantity)], ["Reservado", String(report.inventory.reserved)]];
  const sections: Array<[string, Record<string, number>]> = [["Pedidos por status", report.orders], ["Produção", report.production], ["Integrações", {...report.integrations.syncJobs, ...report.integrations.webhooks, ...report.integrations.notifications, auditorias: report.integrations.auditEntries}]];
  return <><header className="mb-7"><p className="mb-2 text-xs font-bold uppercase tracking-[.2em] text-[var(--gold)]">Observabilidade</p><h1 className="text-3xl font-bold">Relatórios</h1><p className="mt-2 text-[var(--brown-soft)]">Resumo operacional sem dados pessoais.</p></header><section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{cards.map(([label, value]) => <div className="rounded-xl bg-white p-5 shadow-sm" key={label}><p className="text-sm text-[var(--brown-soft)]">{label}</p><p className="mt-3 text-2xl font-bold">{value}</p></div>)}</section><section className="mt-8 grid gap-6 lg:grid-cols-3">{sections.map(([title, values]) => <div className="rounded-xl bg-white p-5 shadow-sm" key={title}><h2 className="mb-3 text-lg font-bold">{title}</h2>{Object.entries(values).map(([key, value]) => <div className="flex justify-between border-t py-2 text-sm" key={key}><span>{key}</span><strong>{value}</strong></div>)}</div>)}</section></>;
}
