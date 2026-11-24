export type ApiErrorCode =
  | "BAD_REQUEST"
  | "UNAUTHORIZED"
  | "FORBIDDEN"
  | "NOT_FOUND"
  | "CONFLICT"
  | "SERVICE_UNAVAILABLE"
  | "NOT_CONFIGURED"
  | "INTERNAL_ERROR";

export type ApiError = {
  error: {
    code: ApiErrorCode;
    message: string;
    requestId: string;
    details?: Record<string, string>;
  };
};

export type ApiSuccess<T> = {
  data: T;
  requestId: string;
};

export function requestId(): string {
  return crypto.randomUUID();
}

export function success<T>(data: T, id = requestId()): Response {
  return Response.json({ data, requestId: id } satisfies ApiSuccess<T>);
}

export function failure(
  status: number,
  code: ApiErrorCode,
  message: string,
  details?: Record<string, string>,
  id = requestId(),
): Response {
  return Response.json(
    { error: { code, message, requestId: id, ...(details ? { details } : {}) } } satisfies ApiError,
    { status },
  );
}

export async function readJson(request: Request): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    throw new ContractError("BAD_REQUEST", "Request body must be valid JSON.");
  }
}

export class ContractError extends Error {
  constructor(
    readonly code: ApiErrorCode,
    message: string,
    readonly details?: Record<string, string>,
  ) {
    super(message);
  }
}

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
