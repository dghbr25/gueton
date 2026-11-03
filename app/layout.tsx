import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Gueton Personalizados",
  description: "Produtos personalizados para pessoas, empresas e instituições.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
