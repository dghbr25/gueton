"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type StorefrontVersion = "v1" | "v2" | "v3";

const allVersions: { id: StorefrontVersion; label: string; href: string }[] = [
  { id: "v1", label: "V1 clássica", href: "/v1" },
  { id: "v2", label: "V2 editorial", href: "/v2" },
  { id: "v3", label: "Principal · Gueton 2027", href: "/" },
];

export function StorefrontVersionSwitcher({ activeVersion }: { activeVersion: StorefrontVersion }) {
  const [disabled, setDisabled] = useState<string[]>([]);

  useEffect(() => {
    let active = true;
    fetch("/api/experiences")
      .then((response) => (response.ok ? response.json() : null))
      .then((payload) => {
        if (!active || !payload?.data?.experiences) return;
        setDisabled(payload.data.experiences.filter((item: { enabled: boolean }) => !item.enabled).map((item: { key: string }) => item.key));
      })
      .catch(() => {});
    return () => { active = false; };
  }, []);

  const versions = allVersions.filter((version) => version.id === activeVersion || !disabled.includes(version.id));

  return (
    <nav
      aria-label="Versões da loja"
      className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 border-b border-[var(--store-border)]/40 bg-[var(--store-surface)] px-4 py-2 text-xs"
    >
      <span className="text-[var(--brown-soft)]">Escolha a experiência:</span>
      {versions.map((version, index) => (
        <span key={version.id} className="inline-flex items-center gap-3">
          {index > 0 && <span aria-hidden="true" className="text-[var(--store-border)]">·</span>}
          {version.id === activeVersion ? (
            <span aria-current="page" className="font-bold text-[var(--brown)]">{version.label}</span>
          ) : (
            <Link href={version.href} className="text-[var(--brown-soft)] underline-offset-4 hover:text-[var(--brown)] hover:underline">
              {version.label}
            </Link>
          )}
        </span>
      ))}
    </nav>
  );
}
