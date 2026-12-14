"use client";
import Link from "next/link";
import type { ReactNode } from "react";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

const links = [
  ["Visão geral", "/admin"], ["Relatórios", "/admin/relatorios"], ["Produtos", "/admin/produtos"], ["Categorias", "/admin/categorias"], ["Estoque", "/admin/estoque"], ["Pedidos", "/admin/pedidos"], ["Personalizações", "/admin/personalizacoes"], ["Artes", "/admin/artes"], ["Experiências da loja", "/admin/experiencias"], ["Clientes", "/admin/clientes"], ["Usuários", "/admin/usuarios"], ["Integração Shopee", "/admin/integracoes/shopee"],
];
export default function AdminLayout({ children }: { children: ReactNode }) {
 const router = useRouter();
 const [ready, setReady] = useState(false);
 useEffect(() => {
   const token = window.localStorage.getItem("gueton-session-token");
   if (!token) { router.replace("/login"); return; }
   fetch("/api/auth/session", { headers: { Authorization: `Bearer ${token}` } })
     .then((response) => response.ok ? response.json() : null)
     .then((body) => { if (!body?.data || !["ADMIN", "OPERATOR"].includes(body.data.role)) router.replace("/login"); else setReady(true); })
     .catch(() => router.replace("/login"));
 }, [router]);
 if (!ready) return <main className="p-12">Carregando...</main>;
 return <div className="min-h-screen bg-[#f5f0e8] text-[var(--brown)]"><aside className="border-b border-[#3f2b20]/10 bg-[var(--brown)] text-[var(--cream)] lg:fixed lg:inset-y-0 lg:w-64 lg:border-0"><div className="flex items-center justify-between px-5 py-5 lg:block"><Link href="/admin" className="text-xl font-bold tracking-[.2em]">GUETON <span className="text-xs font-normal tracking-normal text-[#d8ae66]">ADMIN</span></Link><Link href="/" className="text-xs underline lg:absolute lg:bottom-7 lg:left-6"> Voltar para a loja</Link></div><nav aria-label="Navegação administrativa" className="flex gap-1 overflow-x-auto px-3 pb-3 lg:block lg:px-4 lg:py-8">{links.map(([label, href]) => <Link key={href} href={href} className="block whitespace-nowrap rounded-lg px-3 py-2 text-sm hover:bg-white/10">{label}</Link>)}</nav></aside><main className="p-5 sm:p-8 lg:ml-64 lg:p-12"><div className="mx-auto max-w-6xl">{children}</div></main></div>;
}
