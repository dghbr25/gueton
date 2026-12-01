import { db } from "@/lib/db";
import { failure, success } from "@/lib/contracts/http";
import { getProduct } from "@/lib/products";
import { parseCustomizationFields } from "@/lib/product-customization";

export async function GET(_request: Request, context: { params: Promise<{ slug: string }> }) {
  try {
    const { slug } = await context.params;
    const product = await db.product.findFirst({
      where: { slug, status: "ACTIVE" },
      include: { variants: { where: { isActive: true }, include: { inventory: true } }, images: { orderBy: { sortOrder: "asc" } } },
    });
    if (!product) return failure(404, "NOT_FOUND", "Product not found.");
    const customizationOptions = product.customizationOptions ?? getProduct(product.slug)?.customizationOptions ?? [];
    return success({
      id: product.id,
      slug: product.slug,
      name: product.name,
      variants: product.variants.map((variant) => ({
        id: variant.id,
        name: variant.name,
        priceInCents: Math.round(Number(variant.price) * 100),
        availableQuantity: Math.max(0, (variant.inventory?.quantity ?? 0) - (variant.inventory?.reserved ?? 0)),
      })),
      images: product.images,
      customizationOptions: parseCustomizationFields(customizationOptions),
    });
  } catch {
    return failure(503, "SERVICE_UNAVAILABLE", "Product persistence is unavailable.");
  }
}
