import type { ResolvedCustomization } from "@/lib/product-customization";

export type GuestCartItem = {
  cartItemId: string;
  variantId: string;
  slug: string;
  name: string;
  variantName: string;
  quantity: number;
  unitPrice: number;
  image?: string;
  customization: ResolvedCustomization["selections"];
};

const storageKey = "gueton-guest-cart";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isGuestCartItem(value: unknown): value is GuestCartItem {
  if (!isRecord(value)) return false;
  const item = value;
  const selections = item.customization;
  return typeof item.cartItemId === "string"
    && typeof item.variantId === "string"
    && typeof item.slug === "string"
    && typeof item.name === "string"
    && typeof item.variantName === "string"
    && typeof item.quantity === "number"
    && Number.isInteger(item.quantity)
    && item.quantity >= 1
    && item.quantity <= 99
    && typeof item.unitPrice === "number"
    && Number.isFinite(item.unitPrice)
    && (item.image === undefined || typeof item.image === "string")
    && Array.isArray(selections)
    && selections.every((selection) =>
      isRecord(selection)
      && typeof selection.id === "string"
      && typeof selection.label === "string"
      && typeof selection.value === "string"
      && typeof selection.priceAdjustmentInCents === "number",
    );
}

export function readGuestCart(): GuestCartItem[] {
  const raw = window.localStorage.getItem(storageKey);
  if (!raw) return [];
  const parsed: unknown = JSON.parse(raw);
  if (!Array.isArray(parsed) || !parsed.every(isGuestCartItem)) throw new Error("O carrinho local está em um formato inválido.");
  return parsed;
}

export function writeGuestCart(items: GuestCartItem[]) {
  window.localStorage.setItem(storageKey, JSON.stringify(items));
}
