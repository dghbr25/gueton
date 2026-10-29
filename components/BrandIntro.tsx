"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

export function BrandIntro() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (window.sessionStorage.getItem("gueton-brand-intro-seen") === "1") return;
    const showTimer = window.setTimeout(() => setVisible(true), 0);
    const closeTimer = window.setTimeout(() => {
      window.sessionStorage.setItem("gueton-brand-intro-seen", "1");
      setVisible(false);
    }, 3_200);
    return () => {
      window.clearTimeout(showTimer);
      window.clearTimeout(closeTimer);
    };
  }, []);

  function skip() {
    window.sessionStorage.setItem("gueton-brand-intro-seen", "1");
    setVisible(false);
  }

  if (!visible) return null;

  return (
    <div className="gueton-brand-intro fixed inset-0 z-[60] flex items-center justify-center bg-[var(--brown)] px-6" role="dialog" aria-label="Apresentação Gueton">
      <div className="text-center">
        <Image
          src="/gueton/logo.png"
          alt="Gueton Papelaria Artesanal"
          width={768}
          height={768}
          priority
          className="gueton-brand-intro-logo mx-auto h-64 w-64 rounded-full object-cover shadow-2xl sm:h-80 sm:w-80"
        />
        <p className="mt-7 text-xs font-bold uppercase tracking-[.38em] text-[var(--gold)]">Feito para ser lembrado</p>
        <button type="button" onClick={skip} className="mt-8 text-sm text-[var(--cream)]/75 underline underline-offset-4">
          Entrar na loja
        </button>
      </div>
    </div>
  );
}
