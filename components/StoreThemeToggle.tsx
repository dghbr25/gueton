"use client";

import { useEffect, useRef, type ChangeEvent } from "react";

const storageKey = "gueton-storefront-theme";

export function StoreThemeToggle() {
  const toggleRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const storedTheme = window.localStorage.getItem(storageKey);
    if (storedTheme === "minimal") {
      document.documentElement.dataset.storeTheme = "minimal";
      if (toggleRef.current) toggleRef.current.checked = true;
    }

    return () => {
      delete document.documentElement.dataset.storeTheme;
    };
  }, []);

  function updateTheme(event: ChangeEvent<HTMLInputElement>) {
    if (event.currentTarget.checked) {
      document.documentElement.dataset.storeTheme = "minimal";
      window.localStorage.setItem(storageKey, "minimal");
    } else {
      delete document.documentElement.dataset.storeTheme;
      window.localStorage.setItem(storageKey, "classic");
    }
  }

  return (
    <label
      className="inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-full border border-[var(--store-border)] bg-[var(--store-surface)] px-2.5 py-2 text-xs font-semibold text-[var(--brown)] transition-colors hover:border-[var(--gold)]"
      title="Alternar visual do site"
    >
      <input
        ref={toggleRef}
        type="checkbox"
        role="switch"
        aria-label="Tema minimalista"
        defaultChecked={false}
        onChange={updateTheme}
        className="peer sr-only"
      />
      <span
        aria-hidden="true"
        className="relative h-5 w-9 rounded-full bg-[var(--store-border)] transition-colors after:absolute after:left-0.5 after:top-0.5 after:h-4 after:w-4 after:rounded-full after:bg-white after:shadow-sm after:transition-transform peer-checked:bg-[var(--gold)] peer-checked:after:translate-x-4 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[var(--gold)]"
      />
      <span className="text-[11px] leading-none sm:hidden">Tema</span>
      <span className="hidden sm:inline peer-checked:hidden">Clássico</span>
      <span className="hidden peer-checked:inline">Minimalista</span>
    </label>
  );
}
