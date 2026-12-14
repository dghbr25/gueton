import { getAuthenticatedUser, hasRole } from "@/lib/auth";
import { ContractError, failure, readJson, success } from "@/lib/contracts/http";
import { getDefaultConfig, isExperienceKey, parseExperienceUpdate } from "@/lib/contracts/experiences";
import { recordAdminAudit } from "@/lib/admin-audit";
import { db } from "@/lib/db";
import { readExperience } from "@/lib/experiences";

type Context = { params: Promise<{ key: string }> };

export async function GET(request: Request, context: Context) {
  const user = await getAuthenticatedUser(request);
  if (!user || !hasRole(user.role, ["ADMIN", "OPERATOR"])) return failure(401, "UNAUTHORIZED", "Administrator authentication required.");
  const { key } = await context.params;
  if (!isExperienceKey(key)) return failure(404, "NOT_FOUND", "Experience not found.");
  return success(await readExperience(key));
}

export async function PUT(request: Request, context: Context) {
  try {
    const user = await getAuthenticatedUser(request);
    if (!user || !hasRole(user.role, ["ADMIN", "OPERATOR"])) return failure(401, "UNAUTHORIZED", "Administrator authentication required.");
    const { key } = await context.params;
    if (!isExperienceKey(key)) return failure(404, "NOT_FOUND", "Experience not found.");
    const input = parseExperienceUpdate(key, await readJson(request));
    await db.storefrontExperience.upsert({
      where: { key },
      create: { key, isEnabled: input.enabled, config: input.config },
      update: { isEnabled: input.enabled, config: input.config },
    });
    await recordAdminAudit({ actorId: user.id, action: "UPDATE", entityType: "StorefrontExperience", entityId: key, metadata: { enabled: input.enabled } });
    return success({ key, enabled: input.enabled, config: input.config });
  } catch (error) {
    if (error instanceof ContractError) return failure(400, error.code, error.message, error.details);
    return failure(503, "SERVICE_UNAVAILABLE", "Experience persistence is unavailable.");
  }
}

// Restaura o conteúdo padrão removendo a personalização salva.
export async function DELETE(request: Request, context: Context) {
  try {
    const user = await getAuthenticatedUser(request);
    if (!user || !hasRole(user.role, ["ADMIN", "OPERATOR"])) return failure(401, "UNAUTHORIZED", "Administrator authentication required.");
    const { key } = await context.params;
    if (!isExperienceKey(key)) return failure(404, "NOT_FOUND", "Experience not found.");
    await db.storefrontExperience.deleteMany({ where: { key } });
    await recordAdminAudit({ actorId: user.id, action: "RESET", entityType: "StorefrontExperience", entityId: key });
    return success({ key, enabled: true, config: getDefaultConfig(key) });
  } catch {
    return failure(503, "SERVICE_UNAVAILABLE", "Experience persistence is unavailable.");
  }
}
