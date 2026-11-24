import { getStorefrontCategories } from "@/lib/storefront";
import { success } from "@/lib/contracts/http";

export async function GET() {
  return success({ categories: await getStorefrontCategories() });
}
