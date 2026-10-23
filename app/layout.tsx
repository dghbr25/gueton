import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Gueton — Fundação",
  description: "Fundação técnica do projeto Gueton.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
