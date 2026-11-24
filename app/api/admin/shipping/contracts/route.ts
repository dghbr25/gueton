import { db } from "@/lib/db";
import { getAuthenticatedUser, hasRole } from "@/lib/auth";
import { ContractError, failure, isRecord, readJson, success } from "@/lib/contracts/http";
import type { Prisma } from "@prisma/client";

export async function GET(request: Request) {
  const user = await getAuthenticatedUser(request);
  if (!user || !hasRole(user.role, ["ADMIN", "OPERATOR"])) return failure(401, "UNAUTHORIZED", "Administrator authentication required.");
  return success({ items: await db.shippingContract.findMany({ orderBy: { createdAt: "desc" } }) });
}
export async function POST(request: Request) {
  try {
    const user = await getAuthenticatedUser(request);
    if (!user || !hasRole(user.role, ["ADMIN"])) return failure(401, "UNAUTHORIZED", "Administrator authentication required.");
    const body = await readJson(request);
    if (!isRecord(body) || typeof body.name !== "string" || typeof body.provider !== "string" || !isRecord(body.configuration)) throw new ContractError("BAD_REQUEST", "name, provider and configuration are required.");
    const contract = await db.shippingContract.create({ data: { name: body.name.trim(), provider: body.provider.trim(), configuration: body.configuration as Prisma.InputJsonValue, isActive: body.isActive === true } });
    if (contract.isActive) await db.shippingContract.updateMany({ where: { id: { not: contract.id } }, data: { isActive: false } });
    return success(contract);
  } catch (error) {
    if (error instanceof ContractError) return failure(400, error.code, error.message);
    return failure(503, "SERVICE_UNAVAILABLE", "Shipping contract persistence is unavailable.");
  }
}
