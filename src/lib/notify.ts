import 'server-only';
import { db } from './supabase';

type Payload = Record<string, unknown>;

/** Writes an automation log row; safe when DB is not configured. */
export async function logAutomation(name: string, status: 'success' | 'error' | 'skipped', detail: Payload) {
  const c = db();
  if (!c) return;
  await c.from('automation_logs').insert({ automation: name, status, detail });
}

async function enabled(name: string) {
  const c = db();
  if (!c) return true;
  const { data } = await c.from('automations').select('enabled').eq('key', name).maybeSingle();
  return data ? data.enabled : true;
}

async function withRetry<T>(fn: () => Promise<T>, tries = 3): Promise<T> {
  let err: unknown;
  for (let i = 0; i < tries; i++) {
    try { return await fn(); } catch (e) { err = e; await new Promise((r) => setTimeout(r, 400 * 2 ** i)); }
  }
  throw err;
}

/** Email to reception via Resend. */
export async function emailReception(subject: string, html: string) {
  const key = process.env.RESEND_API_KEY;
  const to = process.env.RECEPTION_EMAIL;
  if (!key || !to) return logAutomation('reception_email', 'skipped', { reason: 'RESEND_API_KEY or RECEPTION_EMAIL not set', subject });
  if (!(await enabled('reception_email'))) return logAutomation('reception_email', 'skipped', { reason: 'disabled' });
  try {
    await withRetry(async () => {
      const r = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ from: process.env.EMAIL_FROM || 'Drashya Website <noreply@besteyehospitalvadodara.com>', to, subject, html }),
      });
      if (!r.ok) throw new Error(`Resend ${r.status}`);
    });
    await logAutomation('reception_email', 'success', { subject });
  } catch (e) {
    await logAutomation('reception_email', 'error', { subject, error: String(e) });
  }
}

/** Sends an APPROVED WhatsApp template via Cloud API. Only transactional templates; requires consent. */
export async function sendWhatsAppTemplate(to: string, template: string, params: string[]) {
  const token = process.env.WHATSAPP_TOKEN;
  const phoneId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  if (!token || !phoneId) return logAutomation(`wa_${template}`, 'skipped', { reason: 'WhatsApp Cloud API pending credentials' });
  if (!(await enabled(`wa_${template}`))) return logAutomation(`wa_${template}`, 'skipped', { reason: 'disabled' });
  try {
    await withRetry(async () => {
      const r = await fetch(`https://graph.facebook.com/v21.0/${phoneId}/messages`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messaging_product: 'whatsapp', to, type: 'template',
          template: { name: template, language: { code: 'en' }, components: [{ type: 'body', parameters: params.map((text) => ({ type: 'text', text })) }] },
        }),
      });
      if (!r.ok) throw new Error(`WhatsApp ${r.status}: ${await r.text()}`);
    });
    await logAutomation(`wa_${template}`, 'success', { to: to.slice(0, 4) + '****' + to.slice(-2) });
  } catch (e) {
    await logAutomation(`wa_${template}`, 'error', { error: String(e) });
  }
}

/** Optional hand-off to n8n / Make for further workflows. */
export async function fireWebhook(event: string, data: Payload) {
  const url = process.env.AUTOMATION_WEBHOOK_URL;
  if (!url) return;
  try {
    await withRetry(async () => {
      const r = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Webhook-Secret': process.env.AUTOMATION_WEBHOOK_SECRET || '' },
        body: JSON.stringify({ event, data, at: new Date().toISOString() }),
      });
      if (!r.ok) throw new Error(`Webhook ${r.status}`);
    });
    await logAutomation(`webhook_${event}`, 'success', {});
  } catch (e) {
    await logAutomation(`webhook_${event}`, 'error', { error: String(e) });
  }
}
