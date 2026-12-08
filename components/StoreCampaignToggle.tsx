"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import {
  getMinimalThemeSnapshot,
  getServerCampaignSnapshot,
  getServerThemeSnapshot,
  getStoreCampaignSnapshot,
  parseStoreCampaign,
  storeCampaignStorageKey,
  subscribeToStorefrontAttributes,
  type StoreCampaign,
} from "@/lib/storefront-mode";

const campaigns: { id: StoreCampaign; label: string }[] = [
  { id: "natal", label: "Natal" },
  { id: "black-friday", label: "Black Friday" },
  { id: "dia-dos-pais", label: "Dia dos Pais" },
  { id: "dia-das-maes", label: "Dia das Mães" },
  { id: "pascoa", label: "Páscoa" },
];

export function StoreCampaignToggle() {
  const [requestedCampaign, setRequestedCampaign] = useState<StoreCampaign>(() => {
    if (typeof window === "undefined") {
      return "natal";
    }

    return parseStoreCampaign(window.localStorage.getItem(storeCampaignStorageKey));
  });
  const campaign = useSyncExternalStore(
    subscribeToStorefrontAttributes,
    getStoreCampaignSnapshot,
    getServerCampaignSnapshot,
  );
  const isMinimal = useSyncExternalStore(
    subscribeToStorefrontAttributes,
    getMinimalThemeSnapshot,
    getServerThemeSnapshot,
  );

  useEffect(() => {
    document.documentElement.dataset.storeCampaign = requestedCampaign;
    window.localStorage.setItem(storeCampaignStorageKey, requestedCampaign);
  }, [requestedCampaign]);

  function selectCampaign(nextCampaign: StoreCampaign) {
    setRequestedCampaign(nextCampaign);
  }

  if (!isMinimal) {
    return null;
  }

  return (
    <div className="border-b border-[var(--brown)]/15 bg-[var(--store-surface-raised)] px-4 py-2 sm:px-8">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-3 text-xs font-semibold text-[var(--brown)] sm:justify-end">
        <fieldset className="flex flex-wrap items-center justify-center gap-3">
          <legend className="sr-only">Personalização do banner</legend>
          {campaigns.map((option) => (
            <label
              key={option.id}
              className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[var(--store-border)] bg-[var(--store-surface)] px-3 py-2 transition hover:border-[var(--gold)]"
            >
              <input
                type="radio"
                name="store-campaign"
                value={option.id}
                checked={campaign === option.id}
                onChange={() => selectCampaign(option.id)}
                className="peer sr-only"
              />
              <span
                aria-hidden="true"
                className="relative h-5 w-9 rounded-full bg-[var(--store-border)] transition-colors after:absolute after:left-0.5 after:top-0.5 after:h-4 after:w-4 after:rounded-full after:bg-white after:shadow-sm after:transition-transform peer-checked:bg-[var(--brown)] peer-checked:after:translate-x-4 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[var(--gold)]"
              />
              <span>{option.label}</span>
            </label>
          ))}
        </fieldset>
      </div>
    </div>
  );
}
