import { ContractError, isRecord } from "@/lib/contracts/http";

export type ShippingAddress = {
  recipient: string; line1: string; number: string; district: string;
  city: string; state: string; postalCode: string; country?: string; line2?: string;
};

export function readShippingAddress(value: unknown): ShippingAddress {
  if (!isRecord(value)) throw new ContractError("BAD_REQUEST", "shippingAddress is required.");
  const fields = ["recipient", "line1", "number", "district", "city", "state", "postalCode"];
  if (fields.some((field) => typeof value[field] !== "string" || !(value[field] as string).trim())) {
    throw new ContractError("BAD_REQUEST", "shippingAddress must contain recipient, line1, number, district, city, state and postalCode.");
  }
  return value as unknown as ShippingAddress;
}

export function quoteFromContract(configuration: unknown, days: number) {
  if (!isRecord(configuration) || typeof configuration.price !== "number" || configuration.price < 0) {
    throw new ContractError("NOT_CONFIGURED", "The active shipping contract has no usable price configured.");
  }
  const configuredDays = typeof configuration.estimatedDays === "number" ? configuration.estimatedDays : days;
  if (!Number.isInteger(configuredDays) || configuredDays < 0) throw new ContractError("NOT_CONFIGURED", "The shipping contract has an invalid delivery deadline.");
  return { price: configuration.price, estimatedDays: configuredDays };
}
