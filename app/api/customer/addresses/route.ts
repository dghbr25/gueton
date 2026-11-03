import { getAuthenticatedUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { ContractError, failure, isRecord, readJson, success } from "@/lib/contracts/http";

type AddressInput = {
  label?: string;
  recipient: string;
  line1: string;
  line2?: string;
  number: string;
  district: string;
  city: string;
  state: string;
  postalCode: string;
  country?: string;
};

function text(value: unknown, field: string, maxLength: number): string {
  if (typeof value !== "string" || !value.trim() || value.trim().length > maxLength) {
    throw new ContractError("BAD_REQUEST", `${field} is required and must contain at most ${maxLength} characters.`);
  }
  return value.trim();
}

function optionalText(value: unknown, field: string, maxLength: number): string | undefined {
  if (value === undefined || value === null || value === "") return undefined;
  return text(value, field, maxLength);
}

function parseAddress(value: unknown): AddressInput {
  if (!isRecord(value)) throw new ContractError("BAD_REQUEST", "Address must be a JSON object.");
  const postalCode = text(value.postalCode, "postalCode", 20);
  const state = text(value.state, "state", 2).toUpperCase();
  if (state.length !== 2) throw new ContractError("BAD_REQUEST", "state must contain exactly 2 characters.");
  return {
    label: optionalText(value.label, "label", 40),
    recipient: text(value.recipient, "recipient", 120),
    line1: text(value.line1, "line1", 160),
    line2: optionalText(value.line2, "line2", 160),
    number: text(value.number, "number", 20),
    district: text(value.district, "district", 100),
    city: text(value.city, "city", 100),
    state,
    postalCode,
    country: optionalText(value.country, "country", 2)?.toUpperCase() ?? "BR",
  };
}

function serializeAddress(address: {
  id: string;
  label: string | null;
  recipient: string;
  line1: string;
  line2: string | null;
  number: string;
  district: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
}) {
  return address;
}

export async function GET(request: Request) {
  try {
    const user = await getAuthenticatedUser(request);
    if (!user?.customer) return failure(401, "UNAUTHORIZED", "A customer session is required.");
    const addresses = await db.address.findMany({
      where: { customerId: user.customer.id },
      orderBy: { updatedAt: "desc" },
    });
    return success({ addresses: addresses.map(serializeAddress) });
  } catch {
    return failure(503, "SERVICE_UNAVAILABLE", "Address persistence is unavailable.");
  }
}

export async function POST(request: Request) {
  try {
    const user = await getAuthenticatedUser(request);
    if (!user?.customer) return failure(401, "UNAUTHORIZED", "A customer session is required.");
    const address = await db.address.create({
      data: { customerId: user.customer.id, ...parseAddress(await readJson(request)) },
    });
    return Response.json({ data: { address: serializeAddress(address) }, requestId: crypto.randomUUID() }, { status: 201 });
  } catch (error) {
    if (error instanceof ContractError) return failure(400, error.code, error.message, error.details);
    return failure(503, "SERVICE_UNAVAILABLE", "Address persistence is unavailable.");
  }
}
