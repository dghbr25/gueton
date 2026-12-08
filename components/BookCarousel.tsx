"use client";

import Image from "next/image";
import { useState } from "react";

const books = [
  {
    src: "/gueton/products/canecas/caneca-01.png",
    alt: "Caneca personalizada Gueton",
    title: "Presentes com significado",
    description: "Produtos personalizados para transformar momentos em lembranças.",
  },
  {
    src: "/gueton/products/garrafas/garrafa-01.png",
    alt: "Garrafa personalizada Gueton",
    title: "Personalize cada detalhe",
    description: "Nome, mensagem e arte pensados para deixar cada peça com a sua identidade.",
  },
  {
    src: "/gueton/products/canecas/caneca-06.png",
    alt: "Caneca com personalização afetiva",
    title: "Detalhes que permanecem",
    description: "Peças produzidas de acordo com cada projeto, com cuidado em cada etapa.",
  },
  {
    src: "/gueton/products/garrafas/garrafa-03.png",
    alt: "Garrafa com estampa personalizada",
    title: "Para pessoas e projetos",
    description: "Soluções personalizadas para presentes, empresas, escolas e instituições.",
  },
  {
    src: "/gueton/products/canecas/caneca-12.png",
    alt: "Caneca personalizada para presentear",
    title: "Ideias que viram produtos",
    description: "Conte o que você imaginou e vamos construir uma personalização com significado.",
  },
];

export function BookCarousel() {
  const [active, setActive] = useState(0);

  const current = books[active];

  function move(direction: 1 | -1) {
    setActive((index) => (index + direction + books.length) % books.length);
  }

  return (
    <section className="mx-auto max-w-6xl px-6 py-16 sm:px-10" aria-label="Soluções personalizadas">
      <div className="store-carousel-panel grid gap-8 overflow-hidden rounded-[2rem] bg-[var(--store-surface-muted)] p-5 sm:p-8 lg:grid-cols-[1.05fr_.95fr] lg:items-center">
        <div className="relative overflow-hidden rounded-[1.5rem] bg-white">
          <Image
            src={current.src}
            alt={current.alt}
            width={1024}
            height={1024}
            className="h-[24rem] w-full object-cover sm:h-[32rem]"
            priority={active === 0}
          />
          <button
            type="button"
            onClick={() => move(-1)}
            className="absolute left-3 top-1/2 rounded-full bg-white/90 px-4 py-2 text-xl shadow"
            aria-label="Imagem anterior"
          >
            ‹
          </button>
          <button
            type="button"
            onClick={() => move(1)}
            className="absolute right-3 top-1/2 rounded-full bg-white/90 px-4 py-2 text-xl shadow"
            aria-label="Próxima imagem"
          >
            ›
          </button>
        </div>
        <div>
          <p className="text-sm font-bold uppercase tracking-[.2em] text-[var(--gold)]">Personalizados Gueton</p>
          <h2 className="mt-4 text-4xl font-bold">{current.title}</h2>
          <p className="mt-4 max-w-md text-lg leading-8 text-[var(--brown-soft)]">{current.description}</p>
          <a
            href={process.env.NEXT_PUBLIC_TIKTOK_SHOP_URL || "/catalogo"}
            target={process.env.NEXT_PUBLIC_TIKTOK_SHOP_URL ? "_blank" : undefined}
            rel={process.env.NEXT_PUBLIC_TIKTOK_SHOP_URL ? "noreferrer" : undefined}
            className="mt-7 inline-block rounded-full bg-[var(--brown)] px-6 py-3 text-sm font-bold text-[var(--cream)]"
          >
            Ver coleção
          </a>
          <div className="mt-7 flex gap-2" aria-label="Selecionar imagem">
            {books.map((book, index) => (
              <button
                type="button"
                key={book.src}
                onClick={() => setActive(index)}
                className={`h-2.5 rounded-full transition-all ${index === active ? "w-10 bg-[var(--brown)]" : "w-2.5 bg-[var(--brown)]/30"}`}
                aria-label={`Mostrar imagem ${index + 1}`}
                aria-current={index === active}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
