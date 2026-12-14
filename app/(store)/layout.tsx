import type { ReactNode } from "react";

// Todas as páginas da loja principal compartilham a paleta Gueton 2027.
export default function StoreLayout({ children }: { children: ReactNode }) {
  return <div className="gueton-2027 min-h-screen">{children}</div>;
}
