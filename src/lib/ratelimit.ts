import 'server-only';
// Simple in-memory sliding window. For multi-instance production use
// Upstash/Redis (see docs/DEPLOYMENT.md). Good enough as a first guard.
const hits = new Map<string, number[]>();
export function rateLimit(key: string, limit = 5, windowMs = 60_000) {
  const now = Date.now();
  const arr = (hits.get(key) || []).filter((t) => now - t < windowMs);
  arr.push(now);
  hits.set(key, arr);
  return arr.length <= limit;
}
export const ipOf = (req: Request) =>
  req.headers.get('x-forwarded-for')?.split(',')[0].trim() || req.headers.get('x-real-ip') || 'unknown';
