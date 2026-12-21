import { NextResponse } from 'next/server';
import { db } from '@/lib/supabase';
import { authorizedCron } from '@/lib/cron';
import { emailReception, logAutomation } from '@/lib/notify';
import { syncSearchConsole } from '@/lib/gsc';

/** Runs daily 20:45 IST: daily enquiry report; Mondays: content calendar; 1st of month: SEO report; GSC sync. */
export async function GET(req: Request) {
  if (!authorizedCron(req)) return new NextResponse('Unauthorized', { status: 401 });
  const c = db();
  if (!c) return NextResponse.json({ skipped: 'database not configured' });
  const now = new Date();
  const dayStart = new Date(new Date(now.getTime() + 5.5 * 3600e3).toISOString().slice(0, 10) + 'T00:00:00+05:30').toISOString();
  const { data: today } = await c.from('leads').select('source,speciality,status').gte('created_at', dayStart);
  const by = (k: 'source' | 'speciality') => Object.entries((today || []).reduce((a: Record<string, number>, l) => { const v = l[k] || 'unspecified'; a[v] = (a[v] || 0) + 1; return a; }, {})).map(([k2, v]) => `<li>${k2}: ${v}</li>`).join('');
  await emailReception(`Daily enquiry report — ${today?.length || 0} new`, `<h3>By source</h3><ul>${by('source')}</ul><h3>By speciality</h3><ul>${by('speciality')}</ul>`);
  await logAutomation('daily_enquiry_report', 'success', { count: today?.length || 0 });

  const gsc = await syncSearchConsole().catch((e) => ({ error: String(e) }));

  if (now.getUTCDay() === 1) {
    const { data: ideas } = await c.from('topic_ideas').select('title,status,planned_date').in('status', ['idea', 'drafting', 'in_review', 'approved', 'scheduled']).order('planned_date').limit(30);
    await emailReception('Weekly content calendar', `<ul>${(ideas || []).map((i) => `<li>${i.planned_date || '—'} · ${i.title} (${i.status})</li>`).join('')}</ul>`);
    await logAutomation('weekly_content_calendar', 'success', {});
  }
  if (new Date(now.getTime() + 5.5 * 3600e3).getUTCDate() === 1) {
    const monthAgo = new Date(now.getTime() - 30 * 864e5).toISOString();
    const { data: m } = await c.from('leads').select('status,submit_page,landing_page').gte('created_at', monthAgo);
    const visited = (m || []).filter((l) => ['visited', 'treatment_advised', 'treatment_completed', 'follow_up'].includes(l.status)).length;
    const pages = Object.entries((m || []).reduce((a: Record<string, number>, l) => { const p = l.landing_page || l.submit_page || '—'; a[p] = (a[p] || 0) + 1; return a; }, {})).sort((a, b) => b[1] - a[1]).slice(0, 10);
    await emailReception('Monthly SEO & conversion report', `<p>Enquiries: ${m?.length || 0} · Visited: ${visited} · Conversion: ${m?.length ? Math.round((visited / m.length) * 100) : 0}%</p><h3>Top landing pages</h3><ol>${pages.map(([p, n]) => `<li>${p} — ${n}</li>`).join('')}</ol>`);
    await logAutomation('monthly_seo_report', 'success', {});
  }
  return NextResponse.json({ ok: true, today: today?.length || 0, gsc });
}
