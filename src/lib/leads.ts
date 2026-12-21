import 'server-only';
import { db } from './supabase';
import { emailReception, sendWhatsAppTemplate, fireWebhook, logAutomation } from './notify';

export const makeRef = (p = 'DRS') => {
  const d = new Date(Date.now() + 5.5 * 3600e3).toISOString().slice(2, 10).replace(/-/g, '');
  return `${p}-${d}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
};
export const normMobile = (m: string) => { const d = m.replace(/\D/g, ''); return d.length === 10 ? `91${d}` : d; };

export type NewLead = Record<string, unknown> & { name: string; mobile: string; consent_contact: boolean; consent_marketing?: boolean };

/** Creates a CRM lead and fires the configured automations. Returns {stored:false} if DB is not configured. */
export async function createLead(input: NewLead) {
  const ref = makeRef();
  const c = db();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const row: Record<string, any> = { ...input, ref, mobile: normMobile(input.mobile), consent_at: input.consent_contact ? new Date().toISOString() : null };
  if (!c) {
    console.warn('[lead] DATABASE NOT CONFIGURED — lead not stored', { ref, speciality: input.speciality, source: input.source });
    await emailReception(`New enquiry ${ref} (DB pending)`, leadHtml(row));
    return { ref, stored: false };
  }
  const { data, error } = await c.from('leads').insert(row).select('id').single();
  if (error) { console.error('[lead] insert failed', error.message); throw new Error('Could not save your request'); }
  await c.from('lead_activities').insert({ lead_id: data.id, type: 'created', detail: { source: row.source, channel: row.channel } });
  await logAutomation('lead_crm_entry', 'success', { ref });
  await Promise.allSettled([
    emailReception(`New ${row.kind} enquiry ${ref} — ${row.speciality || 'general'}`, leadHtml(row)),
    row.consent_contact ? sendWhatsAppTemplate(row.mobile, 'enquiry_ack', [String(row.name).split(' ')[0], ref]) : Promise.resolve(),
    fireWebhook('lead.created', { ref, kind: row.kind, speciality: row.speciality, source: row.source }),
  ]);
  return { ref, stored: true, id: data.id };
}

const esc = (s: unknown) => String(s ?? '').replace(/[<>&"]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' })[c]!);
function leadHtml(r: Record<string, unknown>) {
  const rows = ['ref', 'kind', 'name', 'mobile', 'speciality', 'preferred_date', 'preferred_session', 'insurer', 'policy_type', 'source', 'submit_page', 'message'].filter((k) => r[k]).map((k) => `<tr><td style="padding:4px 12px 4px 0;color:#64748b">${k}</td><td><b>${esc(r[k])}</b></td></tr>`).join('');
  return `<h2 style="font-family:sans-serif;color:#0f2350">New website enquiry</h2><table style="font-family:sans-serif;font-size:14px">${rows}</table><p style="font-family:sans-serif">Open the CRM: ${esc(process.env.NEXT_PUBLIC_SITE_URL || '')}/admin/leads</p>`;
}
