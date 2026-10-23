import { InMemorySyncStore, SyncObservability, makeIdempotencyKey, retryDelay, sanitizeError } from '@/lib/sync';

describe('synchronization guarantees', () => {
  it('sanitizes secrets and computes deterministic retry backoff', () => {
    const sanitized = sanitizeError(new Error('****** token=secret'));
    expect(sanitized.message).toContain('[REDACTED]');
    expect(sanitized.message).not.toContain('secret');
    expect(retryDelay(3, { maxAttempts: 5, baseDelayMs: 100, maxDelayMs: 1000, jitter: 0 })).toBe(400);
    expect(makeIdempotencyKey(' ml ', 'outbound', 'product', 'sku 1')).toBe('ml:outbound:product:sku%201:sync');
  });
  it('deduplicates jobs and retries with sanitized error', () => {
    const sync = new SyncObservability(new InMemorySyncStore(), { maxAttempts: 2, baseDelayMs: 1, maxDelayMs: 10, jitter: 0 });
    const input = { idempotencyKey: 'same', provider: 'ml', direction: 'outbound' as const, entity: 'product' as const, entityId: 'sku' };
    const first = sync.registerJob(input);
    expect(sync.registerJob(input).id).toBe(first.id);
    sync.startJob(first.id);
    const failed = sync.failJob(first.id, new Error('token=top-secret'), true);
    expect(failed.status).toBe('failed');
    expect(failed.lastError?.message).toContain('[REDACTED]');
    expect(failed.lastError?.message).not.toContain('top-secret');
  });
});
