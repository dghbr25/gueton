import { connection } from "next/server";
import { db } from "@/lib/db";
import { products as staticProducts, type Product, type ProductSection } from "@/lib/products";

const sections: readonly ProductSection[] = ["mais-vendidos", "presentes", "personalizados", "kits", "novidades"];

export const fallbackCategories = [
  "Presentes",
  "Personalizados",
  "Personalizados em 3D",
  "Empresas e Igrejas",
  "Kits",
  "Canecas e Garrafas",
  "Papelaria",
];

function toSection(value?: string | null): ProductSection {
  const normalized = value?.trim().toLowerCase().replace(/\s+/g, "-") ?? "";
  return sections.find((section) => section === normalized) ?? "novidades";
}

export async function getStorefrontCategories(): Promise<string[]> {
  await connection();
  try {
    const rows = await db.category.findMany({ where: { isActive: true }, orderBy: { name: "asc" }, select: { name: true } });
    if (rows.length) return rows.map((row) => row.name);
  } catch {}
  return fallbackCategories;
}

// Produtos ativos cadastrados no admin vêm primeiro; o catálogo estático só complementa
// e some quando o mesmo slug foi descontinuado/inativado no banco.
export async function getStorefrontProducts(): Promise<Product[]> {
  await connection();
  try {
    const [rows, hidden] = await Promise.all([
      db.product.findMany({
        where: { status: "ACTIVE" },
        orderBy: { createdAt: "desc" },
        include: {
          images: { orderBy: { sortOrder: "asc" } },
          variants: { where: { isActive: true }, orderBy: { price: "asc" }, take: 1 },
        },
      }),
      db.product.findMany({ where: { status: { not: "ACTIVE" } }, select: { slug: true } }),
    ]);
    const stored: Product[] = rows
      .filter((row) => row.variants.length > 0)
      .map((row) => {
        const urls = [...row.images].sort((a, b) => Number(b.isPrimary) - Number(a.isPrimary)).map((image) => image.url);
        return {
          slug: row.slug,
          name: row.name,
          description: row.description,
          price: Number(row.variants[0].price),
          category: row.category,
          section: toSection(row.section),
          emoji: "🎁",
          ...(urls.length ? { image: urls[0], images: urls } : {}),
          production: row.productionDays ? `${row.productionDays} dias úteis` : "Sob consulta",
          rating: 0,
          reviewCount: 0,
          customizationOptions: Array.isArray(row.customizationOptions) ? row.customizationOptions as Product["customizationOptions"] : undefined,
        };
      });
    const taken = new Set([...stored.map((product) => product.slug), ...hidden.map((row) => row.slug)]);
    return [...stored, ...staticProducts.filter((product) => !taken.has(product.slug))];
  } catch {
    return staticProducts;
  }
}

export async function getStorefrontProduct(slug: string): Promise<Product | undefined> {
  return (await getStorefrontProducts()).find((product) => product.slug === slug);
}
