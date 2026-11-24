import { createCipheriv, createDecipheriv, createHash, randomBytes } from "node:crypto";

/** Encrypts tokens before they are persisted. This module never logs or serializes plaintext. */
export function encryptMercadoLivreToken(value: string, key = process.env.ML_TOKEN_ENCRYPTION_KEY): string {
  if (!key) throw new Error("ML_TOKEN_ENCRYPTION_KEY is not configured");
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", deriveKey(key), iv);
  const encrypted = Buffer.concat([cipher.update(value, "utf8"), cipher.final()]);
  return `${iv.toString("base64url")}.${cipher.getAuthTag().toString("base64url")}.${encrypted.toString("base64url")}`;
}

export function decryptMercadoLivreToken(value: string, key = process.env.ML_TOKEN_ENCRYPTION_KEY): string {
  if (!key) throw new Error("ML_TOKEN_ENCRYPTION_KEY is not configured");
  const [iv, tag, encrypted] = value.split(".");
  if (!iv || !tag || !encrypted) throw new Error("Invalid encrypted Mercado Livre token");
  const decipher = createDecipheriv("aes-256-gcm", deriveKey(key), Buffer.from(iv, "base64url"));
  decipher.setAuthTag(Buffer.from(tag, "base64url"));
  return Buffer.concat([decipher.update(Buffer.from(encrypted, "base64url")), decipher.final()]).toString("utf8");
}

function deriveKey(key: string): Buffer {
  return createHash("sha256").update(key, "utf8").digest();
}
