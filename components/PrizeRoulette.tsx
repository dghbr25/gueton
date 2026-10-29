"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

type Prize = {
  label: string;
  detail: string;
  image?: string;
};

const prizes: Prize[] = [
  { label: "Caderno Tucano", detail: "Um presente da coleção ilustrada.", image: "/gueton/caderno-tucano.png" },
  { label: "Caderno Aberto", detail: "Um presente para escrever novas histórias.", image: "/gueton/caderno-aberto.png" },
  { label: "Kit Isabela", detail: "Um kit especial para presentear.", image: "/gueton/kit-isabela.png" },
  { label: "Giro grátis", detail: "Você ganhou mais uma chance de girar." },
];

export function PrizeRoulette() {
  const [open, setOpen] = useState(false);
  const [spinning, setSpinning] = useState(false);
  const [prize, setPrize] = useState<Prize | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setOpen(window.localStorage.getItem("gueton-roulette-seen") !== "1");
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  function close() {
    window.localStorage.setItem("gueton-roulette-seen", "1");
    setOpen(false);
  }

  function spin() {
    if (spinning || prize) return;
    setSpinning(true);
    window.setTimeout(() => {
      setPrize(prizes[Math.floor(Math.random() * prizes.length)]);
      setSpinning(false);
    }, 1_200);
  }

  if (!open) return null;

  const shopUrl = process.env.NEXT_PUBLIC_TIKTOK_SHOP_URL;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--brown)]/70 p-5" role="dialog" aria-modal="true" aria-labelledby="roulette-title">
      <div className="relative w-full max-w-md rounded-[2rem] bg-[var(--cream)] p-8 text-center shadow-2xl">
        <button type="button" onClick={close} className="absolute right-4 top-4 rounded-full p-2 text-xl" aria-label="Fechar roleta">
          ×
        </button>
        <p className="text-sm font-bold uppercase tracking-[.2em] text-[var(--gold)]">Presente de boas-vindas</p>
        <h2 id="roulette-title" className="mt-3 text-3xl font-bold">Gire e ganhe um carinho</h2>
        <p className="mt-3 text-[var(--brown-soft)]">Escolha um prêmio demonstrativo para conhecer a coleção Gueton.</p>
        <div className="relative mx-auto mt-7 h-72 w-72">
          <div className={`absolute inset-2 rounded-full border-[10px] border-[var(--gold)] bg-[var(--brown)]/10 ${spinning ? "animate-spin" : ""}`}>
            {prizes.map((item, index) => {
              const positions = [
                "left-1/2 top-2 -translate-x-1/2",
                "right-2 top-1/2 -translate-y-1/2",
                "bottom-2 left-1/2 -translate-x-1/2",
                "left-2 top-1/2 -translate-y-1/2",
              ];
              return (
                <div key={item.label} className={`absolute ${positions[index]} flex h-24 w-24 flex-col items-center justify-center overflow-hidden rounded-full border-4 border-[var(--cream)] bg-white shadow-md`}>
                  {item.image ? (
                    <Image src={item.image} alt={item.label} width={96} height={96} className="h-full w-full object-cover" />
                  ) : (
                    <span className="px-2 text-center text-xs font-bold text-[var(--brown)]">Giro grátis</span>
                  )}
                </div>
              );
            })}
          </div>
          <div className="absolute left-1/2 top-1/2 z-10 flex h-20 w-20 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-8 border-[var(--cream)] bg-[var(--brown)] text-4xl text-[var(--cream)] shadow-lg" aria-hidden="true">
            ➜
          </div>
          <div className="absolute left-1/2 top-0 z-20 -translate-x-1/2 text-3xl text-[var(--brown)]" aria-hidden="true">
            ▼
          </div>
        </div>
        {prize ? (
          <>
            <p className="mt-6 text-xl font-bold">{prize.label}</p>
            <p className="mt-2 text-sm text-[var(--brown-soft)]">{prize.detail}</p>
            <p className="mt-4 text-xs text-[var(--brown-soft)]">Demonstração: validação, resgate e créditos reais ainda dependem do backend.</p>
            <a
              href={shopUrl || "/catalogo"}
              target={shopUrl ? "_blank" : undefined}
              rel={shopUrl ? "noreferrer" : undefined}
              className="mt-6 inline-block rounded-full bg-[var(--brown)] px-6 py-3 text-sm font-bold text-[var(--cream)]"
            >
              Ir para a coleção
            </a>
          </>
        ) : (
          <button type="button" onClick={spin} disabled={spinning} className="mt-7 rounded-full bg-[var(--brown)] px-7 py-3 font-bold text-[var(--cream)] disabled:opacity-60">
            {spinning ? "Girando..." : "Girar agora"}
          </button>
        )}
        <button type="button" onClick={close} className="mt-4 block w-full text-sm text-[var(--brown-soft)] underline">
          Continuar navegando
        </button>
      </div>
    </div>
  );
}
