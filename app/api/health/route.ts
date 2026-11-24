import { db } from "@/lib/db";

export async function GET() {
  try {
    await db.$queryRaw`SELECT 1`;
    return Response.json({ status: "ok", checks: { database: "ok" }, timestamp: new Date().toISOString() });
  } catch {
    return Response.json({ status: "degraded", checks: { database: "unavailable" }, timestamp: new Date().toISOString() }, { status: 503 });
  }
}
