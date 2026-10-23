"use client";

import { useEffect, useState } from "react";

export function WelcomeCoupon() {
  const [open, setOpen] = useState(
    () => typeof window !== "undefined" && !localStorage.getItem("gueton-coupon-seen"),
  );

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  });

  function close() {
    localStorage.setItem("gueton-coupon-seen", "1");
    setOpen(false);
  }

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--brown)]/60 p-5"
      role="dialog"
      aria-modal="true"
      aria-labelledby="coupon-title"
    >
      <div className="relative max-w-md rounded-3xl bg-[var(--cream)] p-8 shadow-2xl">
        <button onClick={close} className="absolute right-4 top-4 rounded-full p-2 text-xl" aria-label="Fechar cupom">
          ×
        </button>
        <p className="text-sm font-bold uppercase tracking-widest text-[var(--gold)]">Boas-vindas Gueton</p>
        <h2 id="coupon-title" className="mt-3 text-3xl font-bold">
          Um carinho para sua primeira compra
        </h2>
        <p className="mt-4 text-[var(--brown-soft)]">
          Use o cupom BEMVINDO10. Demonstração: nenhum cadastro foi concluído.
        </p>
        <button onClick={close} className="mt-6 rounded-full bg-[var(--brown)] px-6 py-3 font-bold text-[var(--cream)]">
          Continuar navegando
        </button>
      </div>
    </div>
  );
}

export function WhatsAppButton() {
  const number = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER;
  const message = process.env.NEXT_PUBLIC_WHATSAPP_MESSAGE || "Olá! Quero conhecer a Gueton.";
  const href = number
    ? `https://wa.me/${number}?text=${encodeURIComponent(message)}`
    : `https://wa.me/?text=${encodeURIComponent(message)}`;

  return (
    <a
      className="fixed bottom-5 right-5 z-40 flex items-center gap-2 rounded-full bg-[#25D366] px-5 py-3 font-bold text-white shadow-lg transition-transform hover:-translate-y-0.5"
      href={href}
      target="_blank"
      rel="noreferrer"
      aria-label="Falar com a Gueton pelo WhatsApp"
      title={number ? "Falar com a Gueton pelo WhatsApp" : "Configure o número da loja para abrir o contato direto"}
    >
      <span aria-hidden="true">◉</span>
      Falar no WhatsApp
    </a>
  );
}
