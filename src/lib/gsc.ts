import 'server-only';
import crypto from 'node:crypto';
import { db } from './supabase';
import { site } from './site';
import { logAutomation } from './notify';

/** Google Search Console sync using a service account (added as a user on the GSC property). */
async function token(): Promise<string | null> {
  const raw = process.env.GSC_SERVICE_ACCOUNT_JSON;
  if (!raw) return null;
  const sa = JSON.parse(raw) as { client_email: string; private_key: string };
  const now = Math.floor(Date.now() / 1000);
  const b64 = (o: object) => Buffer.from(JSON.stringify(o)).toString('base64url');
  const unsigned = `${b64({ alg: 'RS256', typ: 'JWT' })}.${b64({ iss: sa.client_email, scope: 'https://www.googleapis.com/auth/webmasters.readonly', aud: 'https://oauth2.googleapis.com/token', iat: now, exp: now + 3600 })}`;
  const sig = crypto.createSign('RSA-SHA256').update(unsigned).sign(sa.private_key, 'base64url');
  const r = await fetch('https://oauth2.googleapis.com/token', { method: 'POST', body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: `${unsigned}.${sig}` }) });
  const j = (await r.json()) as { access_token?: string };
  return j.access_token || null;
}

export async function syncSearchConsole() {
  const c = db();
  const t = await token();
  if (!c || !t) { await logAutomation('gsc_sync', 'skipped', { reason: 'GSC_SERVICE_ACCOUNT_JSON or DB not set' }); return { skipped: true }; }
  const prop = encodeURIComponent(process.env.GSC_PROPERTY || `sc-domain:${new URL(site.url).hostname}`);
  const end = new Date(Date.now() - 2 * 864e5).toISOString().slice(0, 10);
  const r = await fetch(`https://www.googleapis.com/webmasters/v3/sites/${prop}/searchAnalytics/query`, {
    method: 'POST', headers: { Authorization: `Bearer ${t}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ startDate: end, endDate: end, dimensions: ['page', 'query'], rowLimit: 5000 }),
  });
  if (!r.ok) { await logAutomation('gsc_sync', 'error', { status: r.status }); return { error: r.status }; }
  const j = (await r.json()) as { rows?: { keys: string[]; clicks: number; impressions: number; ctr: number; position: number }[] };
  const rows = (j.rows || []).map((x) => ({ date: end, page: new URL(x.keys[0]).pathname, query: x.keys[1], clicks: x.clicks, impressions: x.impressions, ctr: x.ctr, position: x.position }));
  for (let i = 0; i < rows.length; i += 500) await c.from('gsc_daily').upsert(rows.slice(i, i + 500));
  await logAutomation('gsc_sync', 'success', { rows: rows.length, date: end });
  return { rows: rows.length };
}
