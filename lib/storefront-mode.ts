export type StoreCampaign =
  | "natal"
  | "black-friday"
  | "dia-dos-pais"
  | "dia-das-maes"
  | "pascoa";

export const storeCampaignStorageKey = "gueton-storefront-campaign";

export function parseStoreCampaign(value: string | null): StoreCampaign {
  if (
    value === "black-friday" ||
    value === "dia-dos-pais" ||
    value === "dia-das-maes" ||
    value === "pascoa"
  ) {
    return value;
  }

  return "natal";
}

export function subscribeToStorefrontAttributes(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-store-theme", "data-store-campaign"],
  });

  return () => observer.disconnect();
}

export function getStoreCampaignSnapshot() {
  return parseStoreCampaign(document.documentElement.dataset.storeCampaign ?? null);
}

export function getMinimalThemeSnapshot() {
  return document.documentElement.dataset.storeTheme === "minimal";
}

export function getServerCampaignSnapshot(): StoreCampaign {
  return "natal";
}

export function getServerThemeSnapshot() {
  return false;
}
