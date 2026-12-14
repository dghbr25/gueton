"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";

const fallbackCategories = ["Presentes", "Personalizados", "Personalizados em 3D", "Empresas e Igrejas", "Kits", "Canecas e Garrafas", "Papelaria"];
const ideas = ["Caderno personalizado", "Presente para ela", "Kit de papelaria", "Caneca com nome", "Brindes para empresas"];

export function HeaderV3({ logoSrc }: { logoSrc: string }) {
  const [categories, setCategories] = useState(fallbackCategories);
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [ideaIndex, setIdeaIndex] = useState(0);
  const [query, setQuery] = useState("");

  useEffect(() => {
    let active = true;
    fetch("/api/categories")
      .then((response) => (response.ok ? response.json() : null))
      .then((payload) => { if (active && payload?.data?.categories?.length) setCategories(payload.data.categories); })
      .catch(() => {});
    return () => { active = false; };
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => setIdeaIndex((current) => (current + 1) % ideas.length), 2800);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <header className="sticky top-0 z-40 px-3 pt-3 sm:px-6">
      <div
        className={`mx-auto max-w-6xl overflow-hidden rounded-[1.75rem] border backdrop-blur-xl transition-all duration-300 ${
          scrolled
            ? "border-[#7e97b3]/50 bg-[#f0f4f8]/85 shadow-[0_12px_40px_rgb(44_62_80/18%)]"
            : "border-white/60 bg-white/70 shadow-[0_8px_30px_rgb(44_62_80/8%)]"
        }`}
      >
        <div className="h-1 bg-gradient-to-r from-[#2c3e50] via-[#7e97b3] to-[#dfc8a6]" aria-hidden="true" />
        <div className="flex items-center gap-3 px-4 py-2.5 sm:gap-5 sm:px-6">
          <Link href="/" aria-label="Gueton, início" className="shrink-0 transition-transform hover:scale-[1.03]">
            <Image src={logoSrc} alt="Gueton — Papelaria criativa e encadernação personalizada" width={453} height={263} priority className={`w-auto object-contain transition-all duration-300 ${scrolled ? "h-10" : "h-14"}`} />
          </Link>

          <form action="/catalogo" method="get" className="group relative mx-auto hidden min-w-0 max-w-xl flex-1 md:block">
            <label htmlFor="v3-search" className="sr-only">Buscar produtos</label>
            <div className="flex items-center gap-3 rounded-full border border-[#7e97b3]/40 bg-white/80 px-4 py-2.5 transition focus-within:border-[#2c3e50] focus-within:shadow-[0_0_0_4px_rgb(126_151_179/25%)]">
              <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5 shrink-0 text-[#4a6583]" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
              <div className="relative min-w-0 flex-1">
                <input id="v3-search" name="q" type="search" value={query} onChange={(event) => setQuery(event.target.value)} className="w-full bg-transparent text-sm text-[#2c3e50] outline-none" />
                {!query && (
                  <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-0 flex items-center gap-1 truncate text-sm text-[#4a6583]/80 group-focus-within:opacity-60">
                    Buscar por <span key={ideaIndex} className="v3-idea font-semibold text-[#2c3e50]">“{ideas[ideaIndex]}”</span>
                  </span>
                )}
              </div>
              <span className="rounded-full bg-gradient-to-br from-[#dfc8a6] to-[#c8d6e5] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#2c3e50]">✦ Ideias</span>
              <button type="submit" className="rounded-full bg-[#2c3e50] px-4 py-1.5 text-xs font-bold text-[#f0f4f8] transition hover:bg-[#4a6583]">Buscar</button>
            </div>
          </form>

          <nav aria-label="Atalhos da conta" className="ml-auto flex items-center gap-2 text-sm md:ml-0">
            <Link href="/conta" className="hidden rounded-full px-3 py-2 font-medium text-[#2c3e50] transition hover:bg-[#c8d6e5]/60 xl:block">Minha conta</Link>
            <Link href="/pedidos" className="hidden rounded-full px-3 py-2 font-medium text-[#2c3e50] transition hover:bg-[#c8d6e5]/60 xl:block">Pedidos</Link>
            <Link href="/carrinho" className="inline-flex items-center gap-2 rounded-full bg-[#2c3e50] px-4 py-2.5 font-semibold text-[#f0f4f8] shadow-md transition hover:-translate-y-0.5 hover:bg-[#4a6583]">
              <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 7h12l-1 12H7L6 7Z" /><path d="M9 7a3 3 0 0 1 6 0" /></svg>
              Carrinho
            </Link>
            <button type="button" aria-expanded={menuOpen} aria-controls="v3-mobile-menu" onClick={() => setMenuOpen((open) => !open)} className="rounded-full border border-[#7e97b3]/50 px-3 py-2 text-sm font-semibold text-[#2c3e50] lg:hidden">
              {menuOpen ? "Fechar" : "Menu"}
            </button>
          </nav>
        </div>

        <nav aria-label="Categorias da loja" className="hidden items-center gap-1 overflow-x-auto border-t border-[#7e97b3]/25 px-4 py-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden lg:flex">
          <Link href="/catalogo" className="mr-2 shrink-0 rounded-full bg-[#dfc8a6] px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-[#2c3e50] transition hover:bg-[#2c3e50] hover:text-[#dfc8a6]">Tudo</Link>
          {categories.map((category) => (
            <Link key={category} href={`/catalogo?categoria=${encodeURIComponent(category)}`} className="v3-nav-link relative shrink-0 whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-bold uppercase tracking-wide text-[#2c3e50] transition hover:bg-[#c8d6e5]/60">
              {category}
            </Link>
          ))}
          <span className="ml-auto flex shrink-0 items-center gap-4 pl-4 text-xs font-semibold text-[#4a6583]">
            <Link href="/#sobre" className="hover:text-[#2c3e50]">Sobre</Link>
            <Link href="/#contato" className="hover:text-[#2c3e50]">Contato</Link>
          </span>
        </nav>

        {menuOpen && (
          <div id="v3-mobile-menu" className="grid gap-4 border-t border-[#7e97b3]/25 p-4 lg:hidden">
            <form action="/catalogo" method="get" className="flex gap-2">
              <label htmlFor="v3-search-mobile" className="sr-only">Buscar produtos</label>
              <input id="v3-search-mobile" name="q" type="search" placeholder="Buscar presentes, cadernos, kits..." className="min-w-0 flex-1 rounded-full border border-[#7e97b3]/50 bg-white px-4 py-2.5 text-sm" />
              <button type="submit" className="rounded-full bg-[#2c3e50] px-4 text-sm font-bold text-[#f0f4f8]">Buscar</button>
            </form>
            <div className="flex flex-wrap gap-2">
              {categories.map((category) => (
                <Link key={category} href={`/catalogo?categoria=${encodeURIComponent(category)}`} onClick={() => setMenuOpen(false)} className="rounded-full border border-[#7e97b3]/50 bg-white/70 px-3 py-1.5 text-xs font-bold uppercase tracking-wide text-[#2c3e50]">
                  {category}
                </Link>
              ))}
            </div>
            <div className="flex gap-4 text-sm font-semibold text-[#4a6583]">
              <Link href="/conta">Minha conta</Link>
              <Link href="/pedidos">Pedidos</Link>
              <Link href="/#contato">Contato</Link>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
