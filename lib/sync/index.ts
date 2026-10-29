/** Typed, provider-agnostic synchronization observability contracts. */
export type SyncJobStatus = "queued" | "running" | "succeeded" | "failed" | "dead_letter" | "cancelled";
export type SyncAttemptStatus = "running" | "succeeded" | "failed";
export type SyncDirection = "inbound" | "outbound";
export type SyncEntity = "product" | "stock" | "order" | "shipment" | "unknown";
export type WebhookEventStatus = "received" | "processing" | "processed" | "failed" | "ignored";
export type DivergenceKind = "missing" | "value_mismatch" | "status_mismatch" | "unknown";

export interface RetryPolicy {
  readonly maxAttempts: number;
  readonly baseDelayMs: number;
  readonly maxDelayMs: number;
  readonly jitter: number;
}

export const DEFAULT_RETRY_POLICY: RetryPolicy = {
  maxAttempts: 5,
  baseDelayMs: 1_000,
  maxDelayMs: 60_000,
  jitter: 0,
};

export interface SanitizedError {
  readonly code: string;
  readonly message: string;
  readonly retryable: boolean;
  readonly providerStatus?: number;
}

export interface SyncJob {
  readonly id: string;
  readonly idempotencyKey: string;
  readonly provider: string;
  readonly direction: SyncDirection;
  readonly entity: SyncEntity;
  readonly entityId: string;
  readonly status: SyncJobStatus;
  readonly attempts: number;
  readonly createdAt: string;
  readonly updatedAt: string;
  readonly nextAttemptAt?: string;
  readonly lastError?: SanitizedError;
}

export interface WebhookEvent {
  readonly id: string;
  readonly idempotencyKey: string;
  readonly provider: string;
  readonly eventType: string;
  readonly payload: Readonly<Record<string, unknown>>;
  readonly status: WebhookEventStatus;
  readonly receivedAt: string;
}

export interface SyncAttempt {
  readonly id: string;
  readonly jobId: string;
  readonly number: number;
  readonly status: SyncAttemptStatus;
  readonly startedAt: string;
  readonly finishedAt?: string;
  readonly error?: SanitizedError;
}

export interface Divergence {
  readonly id: string;
  readonly jobId: string;
  readonly provider: string;
  readonly entity: SyncEntity;
  readonly entityId: string;
  readonly kind: DivergenceKind;
  readonly localValue: unknown;
  readonly remoteValue: unknown;
  readonly detectedAt: string;
  readonly resolvedAt?: string;
}

export interface SyncStore {
  readonly jobs: Map<string, SyncJob>;
  readonly attempts: Map<string, SyncAttempt>;
  readonly webhooks: Map<string, WebhookEvent>;
  readonly divergences: Map<string, Divergence>;
}

const transitions: Record<SyncJobStatus, readonly SyncJobStatus[]> = {
  queued: ["running", "cancelled"],
  running: ["succeeded", "failed", "dead_letter"],
  failed: ["queued", "dead_letter"],
  succeeded: [],
  dead_letter: [],
  cancelled: [],
};

export function canTransition(from: SyncJobStatus, to: SyncJobStatus): boolean {
  return transitions[from].includes(to);
}

export function assertTransition(from: SyncJobStatus, to: SyncJobStatus): void {
  if (!canTransition(from, to)) {
    throw new Error(`Invalid sync job transition: ${from} -> ${to}`);
  }
}

export function makeIdempotencyKey(
  provider: string,
  direction: SyncDirection,
  entity: SyncEntity,
  entityId: string,
  operation = "sync",
): string {
  return [provider, direction, entity, entityId, operation]
    .map((part) => encodeURIComponent(part.trim()))
    .join(":");
}

export function retryDelay(attempt: number, policy: RetryPolicy = DEFAULT_RETRY_POLICY): number {
  const exponential = Math.min(
    policy.maxDelayMs,
    policy.baseDelayMs * 2 ** Math.max(0, attempt - 1),
  );
  return Math.round(exponential * (1 + policy.jitter));
}

const secret =
  /((?:bearer\s+|token|secret|password|authorization|api[-_]key|access[-_]token|refresh[-_]token)[=: ]+)[^,;\s]+/gi;

export function sanitizeError(error: unknown, retryable = true): SanitizedError {
  const input = error instanceof Error ? error.message : String(error);
  const message = input
    .replace(secret, (_match, prefix: string) => `${prefix}[REDACTED]`)
    .slice(0, 500);
  return {
    code: error instanceof Error && error.name ? error.name : "SYNC_ERROR",
    message,
    retryable,
  };
}

function now(): string {
  return new Date().toISOString();
}

function id(prefix: string): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
}

/** Demonstration-only in-memory adapter. Replace with a durable implementation before production. */
export class InMemorySyncStore implements SyncStore {
  readonly jobs = new Map<string, SyncJob>();
  readonly attempts = new Map<string, SyncAttempt>();
  readonly webhooks = new Map<string, WebhookEvent>();
  readonly divergences = new Map<string, Divergence>();
}

export class SyncObservability {
  constructor(
    private readonly store: SyncStore = new InMemorySyncStore(),
    private readonly policy: RetryPolicy = DEFAULT_RETRY_POLICY,
  ) {}

  registerJob(
    input: Omit<SyncJob, "id" | "status" | "attempts" | "createdAt" | "updatedAt">,
  ): SyncJob {
    const existing = [...this.store.jobs.values()].find(
      (job) => job.idempotencyKey === input.idempotencyKey,
    );
    if (existing) return existing;

    const timestamp = now();
    const job: SyncJob = {
      ...input,
      id: id("job"),
      status: "queued",
      attempts: 0,
      createdAt: timestamp,
      updatedAt: timestamp,
    };
    this.store.jobs.set(job.id, job);
    return job;
  }

  startJob(jobId: string): SyncAttempt {
    const job = this.requireJob(jobId);
    assertTransition(job.status, "running");
    const attempt: SyncAttempt = {
      id: id("attempt"),
      jobId,
      number: job.attempts + 1,
      status: "running",
      startedAt: now(),
    };
    this.store.attempts.set(attempt.id, attempt);
    this.store.jobs.set(jobId, {
      ...job,
      status: "running",
      attempts: attempt.number,
      updatedAt: now(),
    });
    return attempt;
  }

  completeJob(jobId: string): SyncJob {
    const job = this.requireJob(jobId);
    assertTransition(job.status, "succeeded");
    const updated = { ...job, status: "succeeded" as const, updatedAt: now() };
    this.store.jobs.set(jobId, updated);
    return updated;
  }

  failJob(jobId: string, error: unknown, retryable = true): SyncJob {
    const job = this.requireJob(jobId);
    assertTransition(job.status, "failed");
    const sanitized = sanitizeError(error, retryable);
    const terminal = !retryable || job.attempts >= this.policy.maxAttempts;
    const updated: SyncJob = {
      ...job,
      status: terminal ? "dead_letter" : "failed",
      updatedAt: now(),
      ...(terminal
        ? {}
        : { nextAttemptAt: new Date(Date.now() + retryDelay(job.attempts, this.policy)).toISOString() }),
      lastError: sanitized,
    };
    this.store.jobs.set(jobId, updated);
    return updated;
  }

  reprocessJob(jobId: string): SyncJob {
    const job = this.requireJob(jobId);
    if (job.status !== "failed") throw new Error("Only failed jobs can be reprocessed");
    assertTransition(job.status, "queued");
    const updated = { ...job, status: "queued" as const, updatedAt: now() };
    this.store.jobs.set(jobId, updated);
    return updated;
  }

  recordWebhook(input: Omit<WebhookEvent, "id" | "status" | "receivedAt">): WebhookEvent {
    const found = [...this.store.webhooks.values()].find(
      (event) => event.idempotencyKey === input.idempotencyKey,
    );
    if (found) return found;
    const event: WebhookEvent = {
      ...input,
      id: id("webhook"),
      status: "received",
      receivedAt: now(),
    };
    this.store.webhooks.set(event.id, event);
    return event;
  }

  recordDivergence(input: Omit<Divergence, "id" | "detectedAt">): Divergence {
    const divergence: Divergence = { ...input, id: id("divergence"), detectedAt: now() };
    this.store.divergences.set(divergence.id, divergence);
    return divergence;
  }

  private requireJob(jobId: string): SyncJob {
    const job = this.store.jobs.get(jobId);
    if (!job) throw new Error(`Sync job not found: ${jobId}`);
    return job;
  }
}
