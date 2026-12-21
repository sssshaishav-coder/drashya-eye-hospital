import { NextResponse } from 'next/server';
import { db } from '@/lib/supabase';
import { authorizedCron } from '@/lib/cron';
import { sendWhatsAppTemplate, emailReception, logAutomation } from '@/lib/notify';

/** Runs hourly (vercel.json). Reminders, missed appointments, unanswered leads, scheduled publishing. */
export async function GET(req: Request) {
  if (!authorizedCron(req)) return new NextResponse('Unauthorized', { status: 401 });
  const c = db();
  if (!c) return NextResponse.json({ skipped: 'database not configured' });
  const now = new Date();
  const out: Record<string, number> = {};
  const on = async (k: string) => ((await c.from('automations').select('enabled').eq('key', k).maybeSingle()).data?.enabled ?? true);

  // 1. Reminders for confirmed appointments 12–36h ahead (works with a once-daily 10:15 IST run; also safe to call hourly from n8n)
  if (await on('wa_appointment_reminder')) {
    const from = new Date(now.getTime() + 12 * 3600e3).toISOString(), to = new Date(now.getTime() + 36 * 3600e3).toISOString();
    const { data } = await c.from('leads').select('id,name,mobile,appointment_at').eq('appointment_status', 'confirmed').gte('appointment_at', from).lte('appointment_at', to);
    for (const l of data || []) {
      const when = new Date(l.appointment_at).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Kolkata' });
      await sendWhatsAppTemplate(l.mobile, 'appointment_reminder', [l.name.split(' ')[0], when]);
      await c.from('leads').update({ appointment_status: 'reminded' }).eq('id', l.id);
      await c.from('lead_activities').insert({ lead_id: l.id, type: 'reminder_sent' });
    }
    out.reminders = data?.length || 0;
  }

  // 2. Missed appointments (> 3h past, not attended) → follow-up task
  if (await on('missed_appointment_task')) {
    const cutoff = new Date(now.getTime() - 3 * 3600e3).toISOString();
    const { data } = await c.from('leads').select('id,name').in('appointment_status', ['confirmed', 'reminded']).lt('appointment_at', cutoff);
    for (const l of data || []) {
      await c.from('leads').update({ appointment_status: 'missed', follow_up_at: now.toISOString() }).eq('id', l.id);
      await c.from('tasks').insert({ lead_id: l.id, title: `Missed appointment — call ${l.name}`, due_at: now.toISOString() });
    }
    out.missed = data?.length || 0;
  }

  // 3. Unanswered new leads older than 2h → alert (only during OPD-ish hours IST 10–21)
  const istHour = (now.getUTCHours() + 5 + (now.getUTCMinutes() + 30 >= 60 ? 1 : 0)) % 24;
  if (istHour >= 10 && istHour <= 21 && (await on('unanswered_lead_alert'))) {
    const { data } = await c.from('leads').select('ref,name,speciality,created_at').eq('status', 'new').lt('created_at', new Date(now.getTime() - 2 * 3600e3).toISOString()).limit(50);
    if (data?.length) await emailReception(`${data.length} enquiries waiting for a call back`, `<ul>${data.map((l) => `<li>${l.ref} — ${l.speciality || 'general'} (${new Date(l.created_at).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })})</li>`).join('')}</ul>`);
    out.unanswered = data?.length || 0;
  }

  // 4. Publish approved posts whose scheduled time has arrived
  if (await on('blog_publish_scheduled')) {
    const { data } = await c.from('posts').update({ status: 'published' }).eq('status', 'approved').not('reviewed_at', 'is', null).lte('published_at', now.toISOString()).select('slug');
    out.published = data?.length || 0;
  }
  await logAutomation('cron_hourly', 'success', out);
  return NextResponse.json(out);
}
