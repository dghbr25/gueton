"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

export function HeaderCategories({ initial, variant }: { initial: string[]; variant: "mobile" | "desktop" }) {
  const [categories, setCategories] = useState(initial);

  useEffect(() => {
    let active = true;
    fetch("/api/categories")
      .then((response) => (response.ok ? response.json() : null))
      .then((payload) => { if (active && payload?.data?.categories?.length) setCategories(payload.data.categories); })
      .catch(() => {});
    return () => { active = false; };
  }, []);

  if (variant === "mobile") {
    return (
      <nav aria-label="Categorias da loja" className="grid gap-3 py-4 text-sm">
        {categories.map((category) => (
          <Link key={category} href={`/catalogo?categoria=${encodeURIComponent(category)}`} className="rounded-lg px-2 py-1 hover:bg-white">
            {category}
          </Link>
        ))}
      </nav>
    );
  }
  return (
    <nav aria-label="Categorias da loja" className="mx-auto mt-5 hidden max-w-6xl gap-5 overflow-auto text-xs font-bold uppercase tracking-wide lg:flex">
      {categories.map((category) => (
        <Link key={category} href={`/catalogo?categoria=${encodeURIComponent(category)}`} className="whitespace-nowrap hover:text-[var(--blue)]">
          {category}
        </Link>
      ))}
    </nav>
  );
}
