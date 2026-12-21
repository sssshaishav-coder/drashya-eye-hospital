import 'server-only';
import { db } from './supabase';

export type Staff = { user_id: string; full_name: string; role: 'admin' | 'reception' | 'doctor' | 'content_editor' | 'referral_desk'; is_clinical_reviewer: boolean };

/** Validates the Supabase access token from the Authorization header and returns the active staff record. */
export async function getStaff(req: Request): Promise<Staff | null> {
  const c = db();
  if (!c) return null;
  const token = req.headers.get('authorization')?.replace(/^Bearer /, '');
  if (!token) return null;
  const { data: u } = await c.auth.getUser(token);
  if (!u.user) return null;
  const { data } = await c.from('staff').select('user_id,full_name,role,is_clinical_reviewer').eq('user_id', u.user.id).eq('active', true).maybeSingle();
  return (data as Staff) || null;
}

export const can = (s: Staff, area: 'crm' | 'referrals' | 'content' | 'review' | 'admin') => {
  if (s.role === 'admin') return area !== 'review' || s.is_clinical_reviewer;
  switch (area) {
    case 'crm': return s.role === 'reception' || s.role === 'doctor';
    case 'referrals': return s.role === 'referral_desk' || s.role === 'doctor';
    case 'content': return s.role === 'content_editor' || s.role === 'doctor';
    case 'review': return s.is_clinical_reviewer;
    default: return false;
  }
};

export async function audit(actor: string, action: string, entity: string, entity_id: string, detail: object = {}) {
  const c = db();
  if (c) await c.from('audit_logs').insert({ actor, action, entity, entity_id, detail });
}
