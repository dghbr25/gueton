"use client";

import { useSyncExternalStore, type ReactNode } from "react";
import { HeroBannerCarousel } from "@/components/HeroBannerCarousel";
import {
  getMinimalThemeSnapshot,
  getServerCampaignSnapshot,
  getServerThemeSnapshot,
  getStoreCampaignSnapshot,
  subscribeToStorefrontAttributes,
} from "@/lib/storefront-mode";

export function HeroBannerMode({ children }: { children: ReactNode }) {
  const isMinimal = useSyncExternalStore(
    subscribeToStorefrontAttributes,
    getMinimalThemeSnapshot,
    getServerThemeSnapshot,
  );
  const campaign = useSyncExternalStore(
    subscribeToStorefrontAttributes,
    getStoreCampaignSnapshot,
    getServerCampaignSnapshot,
  );

  return isMinimal ? <HeroBannerCarousel key={campaign} campaign={campaign} /> : children;
}
