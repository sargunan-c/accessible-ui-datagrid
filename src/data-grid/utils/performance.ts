export function nowMs(): number {
  if (typeof performance !== 'undefined' && typeof performance.now === 'function') {
    return performance.now();
  }
  return Date.now();
}

export function measureSync<T>(fn: () => T): { result: T; durationMs: number } {
  const start = nowMs();
  const result = fn();
  const durationMs = nowMs() - start;
  return { result, durationMs };
}

export function formatMs(ms: number): string {
  return `${ms.toFixed(2)} ms`;
}
