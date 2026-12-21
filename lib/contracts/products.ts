import { ContractError, isRecord } from "@/lib/contracts/http";
import { parseCustomizationFields, type CustomizationField } from "@/lib/product-customization";

export type ProductInput = {
  slug: string;
  name: string;
  description: string;
  categoryId: string;
  section?: string;
  sku: string;
  priceInCents: number;
  quantity: number;
  productionDays?: number;
  imageUrls: string[];
  customizationOptions?: CustomizationField[];
};

export function normalizeProductSlug(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function text(value: unknown, field: string): string {
  if (typeof value !== "string" || !value.trim()) throw new ContractError("BAD_REQUEST", `${field} is required.`);
  return value.trim();
}

function imageUrls(value: unknown): string[] {
  if (value === undefined) return [];
  if (!Array.isArray(value) || !value.every((item) => typeof item === "string")) throw new ContractError("BAD_REQUEST", "imageUrls must be an array of strings.");
  const urls = value.map((item) => item.trim()).filter(Boolean);
  if (urls.some((url) => !(url.startsWith("/gueton/") || url.startsWith("/uploads/products/") || url.startsWith("https://")))) throw new ContractError("BAD_REQUEST", "Images must use /gueton/, /uploads/products/ paths or HTTPS URLs.");
  return urls;
}

export function parseProductInput(value: unknown): ProductInput {
  if (!isRecord(value)) throw new ContractError("BAD_REQUEST", "Product body must be an object.");
  const priceInCents = value.priceInCents;
  const quantity = value.quantity;
  if (!Number.isInteger(priceInCents) || Number(priceInCents) <= 0) throw new ContractError("BAD_REQUEST", "priceInCents must be a positive integer.");
  if (!Number.isInteger(quantity) || Number(quantity) < 0) throw new ContractError("BAD_REQUEST", "quantity must be a non-negative integer.");
  const productionDays = value.productionDays === undefined ? undefined : value.productionDays;
  if (productionDays !== undefined && (!Number.isInteger(productionDays) || Number(productionDays) < 0)) throw new ContractError("BAD_REQUEST", "productionDays must be a non-negative integer.");
  let customizationOptions: CustomizationField[] | undefined;
  if (value.customizationOptions !== undefined) {
    try {
      customizationOptions = parseCustomizationFields(value.customizationOptions);
    } catch (error) {
      throw new ContractError("BAD_REQUEST", error instanceof Error ? error.message : "customizationOptions is invalid.");
    }
  }
  const slug = normalizeProductSlug(text(value.slug, "slug"));
  if (!slug) throw new ContractError("BAD_REQUEST", "slug must contain letters or numbers.");
  return {
    slug,
    name: text(value.name, "name"),
    description: text(value.description, "description"),
    categoryId: text(value.categoryId ?? value.category, "categoryId"),
    sku: text(value.sku, "sku").toUpperCase(),
    priceInCents: Number(priceInCents),
    quantity: Number(quantity),
    ...(typeof value.section === "string" && value.section.trim() ? { section: value.section.trim() } : {}),
    ...(productionDays === undefined ? {} : { productionDays: Number(productionDays) }),
    imageUrls: imageUrls(value.imageUrls),
    ...(customizationOptions === undefined ? {} : { customizationOptions }),
  };
}
