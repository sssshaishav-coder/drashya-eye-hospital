import { NextResponse } from 'next/server';
import { db, integrations } from '@/lib/supabase';
import { getStaff, can, audit, type Staff } from '@/lib/adminAuth';
import { generateIdeas, generateDraft } from '@/lib/blogai';
import { sendWhatsAppTemplate } from '@/lib/notify';
import { demo } from '@/lib/demo';

type Ctx = { params: Promise<{ path: string[] }> };
const J = (d: unknown, status = 200) => NextResponse.json(d, { status });
const deny = () => J({ error: 'Not permitted for your role' }, 403);

const LEAD_FIELDS = ['status', 'assigned_to', 'follow_up_at', 'appointment_at', 'appointment_status', 'notes', 'speciality', 'preferred_doctor'];
const REF_FIELDS = ['status', 'appointment_at', 'feedback_note'];
const POST_FIELDS = ['title', 'slug', 'excerpt', 'body_md', 'category', 'meta_title', 'meta_description', 'faqs', 'cover_image', 'primary_keyword', 'social_captions', 'review_notes'];
const pick = (o: Record<string, unknown>, keys: string[]) => Object.fromEntries(Object.entries(o).filter(([k]) => keys.includes(k)));

async function handle(req: Request, ctx: Ctx, method: string) {
  const [res, id, action] = (await ctx.params).path;
  const c = db();

  // ── Demo mode: no database configured. Returns clearly-labelled DEMO data, read-only. ──
  if (!c) {
    if (res === 'me') return J({ demo: true, staff: { full_name: 'Demo viewer', role: 'admin', is_clinical_reviewer: false }, integrations: integrations() });
    if (method !== 'GET') return J({ error: 'Demo mode — connect the database to make changes.' }, 400);
    return J({ demo: true, ...(demo(res) as object) });
  }

  const s = await getStaff(req);
  if (!s) return J({ error: 'Please sign in' }, 401);
  const body = method === 'GET' ? {} : await req.json().catch(() => ({}));
  const url = new URL(req.url);

  switch (res) {
    case 'me': return J({ staff: s, integrations: integrations() });

    case 'stats': {
      const since30 = new Date(Date.now() - 30 * 864e5).toISOString();
      const today = new Date(new Date(Date.now() + 5.5 * 3600e3).toISOString().slice(0, 10) + 'T00:00:00+05:30').toISOString();
      const [{ data: leads }, { data: ev }, { count: pendingPosts }, { count: pubPosts }, { data: refs }, { data: tasks }, { data: gsc }] = await Promise.all([
        c.from('leads').select('id,created_at,status,source,speciality,appointment_status,appointment_at,landing_page,submit_page,follow_up_at').gte('created_at', new Date(Date.now() - 180 * 864e5).toISOString()),
        c.from('site_events').select('event,path,created_at').gte('created_at', since30),
        c.from('posts').select('*', { count: 'exact', head: true }).eq('status', 'in_review'),
        c.from('posts').select('*', { count: 'exact', head: true }).eq('status', 'published'),
        c.from('referrals').select('status,created_at'),
        c.from('tasks').select('id').eq('done', false),
        c.from('gsc_daily').select('page,query,clicks,impressions').gte('date', since30.slice(0, 10)),
      ]);
      return J(computeStats(leads || [], ev || [], refs || [], tasks?.length || 0, pendingPosts || 0, pubPosts || 0, gsc || [], today, since30));
    }

    case 'leads': {
      if (!can(s, 'crm')) return deny();
      if (method === 'GET' && !id) {
        let q = c.from('leads').select('*').order('created_at', { ascending: false }).limit(300);
        const st = url.searchParams.get('status'); if (st) q = q.eq('status', st);
        const src = url.searchParams.get('source'); if (src) q = q.eq('source', src);
        const { data } = await q; return J({ leads: data });
      }
      if (method === 'GET' && id) {
        const [{ data: lead }, { data: acts }] = await Promise.all([c.from('leads').select('*').eq('id', id).single(), c.from('lead_activities').select('*').eq('lead_id', id).order('created_at', { ascending: false })]);
        return J({ lead, activities: acts });
      }
      if (method === 'PATCH' && id) {
        const patch = pick(body, LEAD_FIELDS);
        const { data: before } = await c.from('leads').select('status,appointment_status,name,mobile,consent_contact,first_contacted_at').eq('id', id).single();
        if (patch.status && patch.status !== 'new' && !before?.first_contacted_at) (patch as Record<string, unknown>).first_contacted_at = new Date().toISOString();
        const { error } = await c.from('leads').update(patch).eq('id', id);
        if (error) return J({ error: error.message }, 400);
        await c.from('lead_activities').insert({ lead_id: id, actor: s.user_id, type: patch.status && patch.status !== before?.status ? 'status_change' : 'update', detail: patch });
        // Appointment confirmed → WhatsApp confirmation (transactional, consented)
        if (patch.appointment_status === 'confirmed' && before?.appointment_status !== 'confirmed' && patch.appointment_at && before?.consent_contact) {
          const when = new Date(String(patch.appointment_at)).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Kolkata' });
          await sendWhatsAppTemplate(before.mobile, 'appointment_confirmation', [before.name.split(' ')[0], when]);
        }
        await audit(s.user_id, 'lead.update', 'lead', id, patch);
        return J({ ok: true });
      }
      if (method === 'POST' && id && action === 'note') {
        await c.from('lead_activities').insert({ lead_id: id, actor: s.user_id, type: 'note', detail: { text: String(body.text || '').slice(0, 2000) } });
        return J({ ok: true });
      }
      break;
    }

    case 'tasks': {
      if (method === 'GET') { const { data } = await c.from('tasks').select('*, leads(ref,name,mobile)').eq('done', false).order('due_at').limit(100); return J({ tasks: data }); }
      if (method === 'PATCH' && id) { await c.from('tasks').update({ done: !!body.done }).eq('id', id); return J({ ok: true }); }
      break;
    }

    case 'referrals': {
      if (!can(s, 'referrals')) return deny();
      if (method === 'GET' && !id) { const { data } = await c.from('referrals').select('*, referrers(name,clinic_name,mobile,email), referral_files(id,storage_path)').order('created_at', { ascending: false }).limit(300); return J({ referrals: data }); }
      if (method === 'GET' && id && action === 'file') {
        const { data: f } = await c.from('referral_files').select('storage_path').eq('id', url.searchParams.get('f') || '').eq('referral_id', id).single();
        if (!f) return J({ error: 'Not found' }, 404);
        const { data } = await c.storage.from('referral-reports').createSignedUrl(f.storage_path, 120);
        await audit(s.user_id, 'referral.file_view', 'referral', id, { path: f.storage_path });
        return J({ url: data?.signedUrl });
      }
      if (method === 'PATCH' && id) {
        const patch = pick(body, REF_FIELDS);
        if (patch.status === 'feedback_sent') {
          const { data: r } = await c.from('referrals').select('consent_feedback').eq('id', id).single();
          if (!r?.consent_feedback) return J({ error: 'Patient has not authorised feedback to the referring doctor.' }, 400);
        }
        await c.from('referrals').update(patch).eq('id', id);
        await audit(s.user_id, 'referral.update', 'referral', id, patch);
        return J({ ok: true });
      }
      break;
    }

    case 'posts': {
      if (!can(s, 'content')) return deny();
      if (method === 'GET' && !id) { const { data } = await c.from('posts').select('id,slug,title,category,status,ai_generated,reviewer_name,reviewed_at,published_at,updated_at,gsc_clicks,gsc_impressions').order('updated_at', { ascending: false }); return J({ posts: data }); }
      if (method === 'GET' && id) { const { data } = await c.from('posts').select('*').eq('id', id).single(); return J({ post: data }); }
      if (method === 'POST' && id === 'generate') {
        const { data: idea } = await c.from('topic_ideas').select('*').eq('id', body.idea_id).single();
        if (!idea) return J({ error: 'Idea not found' }, 404);
        try {
          const d = await generateDraft(idea);
          const slug = String(d.slug || idea.title).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60);
          const { data: post, error } = await c.from('posts').insert({
            slug: `${slug}-${Math.random().toString(36).slice(2, 5)}`, title: d.title, excerpt: d.excerpt, body_md: d.body_md, category: idea.category,
            primary_keyword: idea.primary_keyword, meta_title: d.meta_title, meta_description: d.meta_description, faqs: d.faqs, internal_links: d.internal_links,
            image_suggestions: d.image_suggestions, social_captions: d.social_captions, review_notes: (d.clinical_review_notes || []).map((x: string) => `• ${x}`).join('\n'),
            status: 'draft', ai_generated: true, created_by: s.user_id,
          }).select('id').single();
          if (error) return J({ error: error.message }, 400);
          await c.from('topic_ideas').update({ status: 'drafting', post_id: post.id }).eq('id', idea.id);
          return J({ id: post.id });
        } catch (e) { return J({ error: (e as Error).message }, 502); }
      }
      if (method === 'POST' && !id) {
        const { data, error } = await c.from('posts').insert({ ...pick(body, POST_FIELDS), status: 'draft', created_by: s.user_id }).select('id').single();
        return error ? J({ error: error.message }, 400) : J({ id: data.id });
      }
      if (method === 'PATCH' && id) {
        const patch: Record<string, unknown> = pick(body, POST_FIELDS);
        const { data: cur } = await c.from('posts').select('status').eq('id', id).single();
        // Workflow transitions
        if (body.transition === 'submit') patch.status = 'in_review';
        if (body.transition === 'request_changes') { if (!can(s, 'review')) return deny(); patch.status = 'changes_requested'; }
        if (body.transition === 'approve' || body.transition === 'publish') {
          if (!can(s, 'review')) return J({ error: 'Only an authorised clinical reviewer can approve clinical content.' }, 403);
          if (cur?.status !== 'in_review' && cur?.status !== 'approved') return J({ error: 'Submit the draft for review first.' }, 400);
          patch.reviewer_id = s.user_id; patch.reviewer_name = s.full_name; patch.reviewed_at = new Date().toISOString();
          const when = body.publish_at ? new Date(body.publish_at) : new Date();
          patch.published_at = when.toISOString();
          patch.status = when.getTime() <= Date.now() + 60_000 ? 'published' : 'approved'; // future → scheduled via hourly cron
        }
        if (body.transition === 'archive') patch.status = 'archived';
        // Any content edit after approval sends it back to review.
        if (!body.transition && (cur?.status === 'approved' || cur?.status === 'published') && ['body_md', 'title', 'faqs'].some((k) => k in patch)) { patch.status = 'in_review'; patch.reviewed_at = null; patch.reviewer_id = null; }
        const { error } = await c.from('posts').update(patch).eq('id', id);
        if (error) return J({ error: error.message }, 400);
        await audit(s.user_id, `post.${body.transition || 'edit'}`, 'post', id, { status: patch.status });
        return J({ ok: true, status: patch.status });
      }
      break;
    }

    case 'ideas': {
      if (!can(s, 'content')) return deny();
      if (method === 'GET') { const { data } = await c.from('topic_ideas').select('*, posts(status,gsc_clicks,gsc_impressions)').order('created_at', { ascending: false }).limit(200); return J({ ideas: data }); }
      if (method === 'POST' && id === 'generate') {
        const [{ data: p }, { data: i }] = await Promise.all([c.from('posts').select('title'), c.from('topic_ideas').select('title')]);
        try {
          const ideas = await generateIdeas([...(p || []), ...(i || [])].map((x) => x.title), 10);
          const { data } = await c.from('topic_ideas').insert(ideas.map((x) => ({ ...x, status: 'idea' }))).select('id');
          return J({ added: data?.length || 0 });
        } catch (e) { return J({ error: (e as Error).message }, 502); }
      }
      if (method === 'PATCH' && id) { await c.from('topic_ideas').update(pick(body, ['status', 'planned_date', 'title'])).eq('id', id); return J({ ok: true }); }
      break;
    }

    case 'automations': {
      if (s.role !== 'admin') return deny();
      if (method === 'GET') {
        const [{ data: a }, { data: l }] = await Promise.all([c.from('automations').select('*').order('key'), c.from('automation_logs').select('*').order('created_at', { ascending: false }).limit(100)]);
        return J({ automations: a, logs: l });
      }
      if (method === 'PATCH' && id) { await c.from('automations').update({ enabled: !!body.enabled }).eq('key', id); await audit(s.user_id, 'automation.toggle', 'automation', id, { enabled: !!body.enabled }); return J({ ok: true }); }
      break;
    }

    case 'templates': {
      if (s.role !== 'admin') return deny();
      if (method === 'GET') { const { data } = await c.from('wa_templates').select('*'); return J({ templates: data }); }
      if (method === 'PATCH' && id) { await c.from('wa_templates').update(pick(body, ['enabled', 'body_preview', 'meta_status'])).eq('name', id); return J({ ok: true }); }
      break;
    }

    case 'staff': {
      if (method === 'GET') { const { data } = await c.from('staff').select('user_id,full_name,role').eq('active', true); return J({ staff: data }); }
      break;
    }
  }
  return J({ error: 'Not found' }, 404);
}

type L = { created_at: string; status: string; source: string; speciality: string | null; appointment_status: string | null; appointment_at: string | null; landing_page: string | null; submit_page: string | null; follow_up_at: string | null };
function computeStats(leads: L[], ev: { event: string; path: string | null; created_at: string }[], refs: { status: string; created_at: string }[], openTasks: number, pendingPosts: number, pubPosts: number, gsc: { page: string; query: string; clicks: number; impressions: number }[], today: string, since30: string) {
  const l30 = leads.filter((l) => l.created_at >= since30);
  const visitedSet = ['visited', 'treatment_advised', 'treatment_completed', 'follow_up'];
  const count = <T,>(arr: T[], f: (x: T) => string | null) => Object.entries(arr.reduce((a: Record<string, number>, x) => { const k = f(x) || 'unspecified'; a[k] = (a[k] || 0) + 1; return a; }, {})).sort((a, b) => b[1] - a[1]);
  const months = [...Array(6)].map((_, i) => { const d = new Date(); d.setMonth(d.getMonth() - (5 - i)); return d.toISOString().slice(0, 7); });
  const pagesWithAppts = count(leads.filter((l) => l.appointment_status && ['confirmed', 'reminded', 'attended'].includes(l.appointment_status) || visitedSet.includes(l.status)), (l) => l.landing_page || l.submit_page).slice(0, 10);
  const todayStr = new Date(Date.now() + 5.5 * 3600e3).toISOString().slice(0, 10);
  return {
    today: {
      newLeads: leads.filter((l) => l.created_at >= today).length,
      appointmentsToday: leads.filter((l) => l.appointment_at && new Date(new Date(l.appointment_at).getTime() + 5.5 * 3600e3).toISOString().slice(0, 10) === todayStr).length,
      pendingCalls: leads.filter((l) => l.status === 'new').length,
      pendingWhatsApp: leads.filter((l) => l.status === 'new' && l.source === 'whatsapp').length,
      referrals: refs.filter((r) => r.status === 'received').length,
      missed: leads.filter((l) => l.appointment_status === 'missed').length,
      followUpsDue: leads.filter((l) => l.follow_up_at && l.follow_up_at <= new Date().toISOString()).length + openTasks,
    },
    crm: {
      total30: l30.length,
      booked30: l30.filter((l) => l.appointment_status && l.appointment_status !== 'requested').length,
      visited30: l30.filter((l) => visitedSet.includes(l.status)).length,
      conversion30: l30.length ? Math.round((l30.filter((l) => visitedSet.includes(l.status)).length / l30.length) * 100) : 0,
      bySource: count(l30, (l) => l.source), bySpeciality: count(l30, (l) => l.speciality).slice(0, 10),
      pipeline: count(leads, (l) => l.status),
      monthly: months.map((m) => [m, leads.filter((l) => l.created_at.startsWith(m)).length]),
      referrals30: refs.filter((r) => r.created_at >= since30).length,
    },
    growth: {
      whatsappClicks: ev.filter((e) => e.event === 'whatsapp_click').length,
      callClicks: ev.filter((e) => e.event === 'call_click').length,
      formSubmits: ev.filter((e) => e.event === 'form_submit').length,
      topPagesByActions: count(ev.filter((e) => ['whatsapp_click', 'call_click', 'book_click'].includes(e.event)), (e) => e.path).slice(0, 10),
      appointmentPages: pagesWithAppts,
      organicClicks: gsc.reduce((a, g) => a + g.clicks, 0), organicImpressions: gsc.reduce((a, g) => a + g.impressions, 0),
      topQueries: Object.entries(gsc.reduce((a: Record<string, number>, g) => { a[g.query] = (a[g.query] || 0) + g.clicks; return a; }, {})).sort((a, b) => b[1] - a[1]).slice(0, 10),
    },
    content: { pendingReview: pendingPosts, published: pubPosts },
  };
}

export const GET = (r: Request, c: Ctx) => handle(r, c, 'GET');
export const POST = (r: Request, c: Ctx) => handle(r, c, 'POST');
export const PATCH = (r: Request, c: Ctx) => handle(r, c, 'PATCH');
