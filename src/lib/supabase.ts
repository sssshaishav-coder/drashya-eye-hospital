import 'server-only';
import { createClient, SupabaseClient } from '@supabase/supabase-js';

let admin: SupabaseClient | null = null;

/** Service-role client. Server-side only — never import from a client component. */
export function db(): SupabaseClient | null {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;
  if (!admin) admin = createClient(url, key, { auth: { persistSession: false } });
  return admin;
}

export const integrations = () => ({
  database: !!(process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY),
  ai: !!process.env.ANTHROPIC_API_KEY,
  whatsappApi: !!(process.env.WHATSAPP_TOKEN && process.env.WHATSAPP_PHONE_NUMBER_ID),
  email: !!process.env.RESEND_API_KEY,
  ga4: !!process.env.NEXT_PUBLIC_GA4_ID,
  searchConsole: !!process.env.GSC_SERVICE_ACCOUNT_JSON,
  captcha: !!process.env.TURNSTILE_SECRET_KEY,
  automationWebhook: !!process.env.AUTOMATION_WEBHOOK_URL,
});
