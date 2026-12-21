-- ════════════════════════════════════════════════════════════════════
-- Drashya Eye Hospital — database schema (Supabase / PostgreSQL 15+)
-- Run once in Supabase → SQL editor. Safe to re-run (IF NOT EXISTS).
-- All public-site writes go through server routes using the service role.
-- RLS is ON for every table; staff access is role-based via `staff`.
-- Patient enquiries are kept separate from clinical medical records.
-- ════════════════════════════════════════════════════════════════════

create extension if not exists pgcrypto;

-- ── Staff & roles ────────────────────────────────────────────────────
do $$ begin
  create type staff_role as enum ('admin', 'reception', 'doctor', 'content_editor', 'referral_desk');
exception when duplicate_object then null; end $$;

create table if not exists staff (
  user_id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  role staff_role not null default 'reception',
  is_clinical_reviewer boolean not null default false, -- may approve clinical content
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create or replace function is_staff(roles staff_role[] default null) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from staff s where s.user_id = auth.uid() and s.active
                 and (roles is null or s.role = any(roles) or s.role = 'admin'));
$$;

-- ── Leads / CRM ──────────────────────────────────────────────────────
do $$ begin
  create type lead_status as enum ('new','contacted','appointment_scheduled','visited','treatment_advised','treatment_completed','follow_up','not_converted','closed');
exception when duplicate_object then null; end $$;

create table if not exists leads (
  id uuid primary key default gen_random_uuid(),
  ref text unique not null,
  kind text not null default 'appointment' check (kind in ('appointment','insurance','chat','whatsapp','call','referral')),
  name text not null,
  mobile text not null,
  email text,
  age int check (age between 0 and 120),
  city text default 'Vadodara',
  speciality text,
  preferred_doctor text,
  preferred_date date,
  preferred_session text,
  message text,
  insurer text,
  policy_type text,
  source text not null default 'direct',   -- google_organic | google_maps | whatsapp | website_chat | voice_assistant | instagram | facebook | doctor_referral | direct_call | direct | other
  channel text,                             -- form | website_chat | voice_assistant | whatsapp | phone
  landing_page text,
  submit_page text,
  referrer_url text,
  utm jsonb default '{}'::jsonb,
  consent_contact boolean not null default false,
  consent_marketing boolean not null default false,
  consent_at timestamptz,
  status lead_status not null default 'new',
  assigned_to uuid references staff(user_id),
  follow_up_at timestamptz,
  appointment_at timestamptz,
  appointment_status text check (appointment_status in ('requested','confirmed','reminded','attended','missed','cancelled','rescheduled')) default 'requested',
  notes text,
  first_contacted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists leads_status_idx on leads(status);
create index if not exists leads_created_idx on leads(created_at desc);
create index if not exists leads_source_idx on leads(source);
create index if not exists leads_followup_idx on leads(follow_up_at) where follow_up_at is not null;

create table if not exists lead_activities (
  id bigserial primary key,
  lead_id uuid not null references leads(id) on delete cascade,
  actor uuid references staff(user_id),
  type text not null,           -- created | status_change | note | call | whatsapp | assignment | reminder_sent
  detail jsonb default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists tasks (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid references leads(id) on delete cascade,
  referral_id uuid,
  title text not null,
  due_at timestamptz not null,
  assigned_to uuid references staff(user_id),
  done boolean not null default false,
  created_at timestamptz not null default now()
);

-- ── Referral ecosystem ───────────────────────────────────────────────
create table if not exists referrers (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  qualification text,
  clinic_name text,
  mobile text unique not null,
  email text,
  reg_no text,
  verified boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists referrals (
  id uuid primary key default gen_random_uuid(),
  code text unique not null,
  referrer_id uuid not null references referrers(id),
  patient_name text not null,
  patient_mobile text not null,
  patient_age int,
  category text not null,
  urgency text not null default 'routine' check (urgency in ('routine','soon','urgent')),
  preferred_consultation text,
  notes text,
  consent_patient boolean not null,
  consent_reports boolean not null default false,
  consent_feedback boolean not null default false,
  status text not null default 'received' check (status in ('received','acknowledged','scheduled','seen','feedback_sent','closed','could_not_contact')),
  appointment_at timestamptz,
  lead_id uuid references leads(id),
  feedback_note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists referral_files (
  id uuid primary key default gen_random_uuid(),
  referral_id uuid not null references referrals(id) on delete cascade,
  storage_path text not null,     -- private bucket: referral-reports
  mime text, size_bytes int,
  created_at timestamptz not null default now()
);

-- ── Content: blog & editorial calendar ──────────────────────────────
create table if not exists topic_ideas (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category text not null,
  search_intent text,             -- informational | commercial | local | navigational
  primary_keyword text,
  secondary_keywords text[] default '{}',
  local_relevance text,
  status text not null default 'idea' check (status in ('idea','drafting','in_review','approved','scheduled','published','rejected')),
  post_id uuid,
  planned_date date,
  created_at timestamptz not null default now()
);

create table if not exists posts (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  excerpt text not null default '',
  body_md text not null default '',
  category text not null,
  primary_keyword text,
  meta_title text,
  meta_description text,
  faqs jsonb default '[]'::jsonb,
  internal_links jsonb default '[]'::jsonb,
  image_suggestions jsonb default '[]'::jsonb,
  social_captions jsonb default '{}'::jsonb,
  cover_image text,
  status text not null default 'draft' check (status in ('draft','in_review','changes_requested','approved','published','archived')),
  ai_generated boolean not null default false,
  reviewer_id uuid references staff(user_id),
  reviewer_name text,
  reviewed_at timestamptz,
  review_notes text,
  published_at timestamptz,
  gsc_clicks int default 0, gsc_impressions int default 0, gsc_position numeric,
  created_by uuid references staff(user_id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  -- Hard rule: nothing is published without a recorded clinical review.
  constraint publish_requires_review check (status <> 'published' or (reviewer_id is not null and reviewed_at is not null))
);
alter table topic_ideas drop constraint if exists topic_ideas_post_fk;
alter table topic_ideas add constraint topic_ideas_post_fk foreign key (post_id) references posts(id) on delete set null;

-- ── Trust & CMS-editable data ────────────────────────────────────────
create table if not exists testimonials (
  id uuid primary key default gen_random_uuid(),
  patient_display_name text not null,
  treatment text,
  story text not null,
  consent_on_file boolean not null default false,  -- written consent stored offline / scanned
  consent_reference text,
  published boolean not null default false,
  created_at timestamptz not null default now(),
  constraint publish_requires_consent check (not published or consent_on_file)
);

create table if not exists site_settings (key text primary key, value jsonb not null, updated_at timestamptz default now(), updated_by uuid);
create table if not exists insurers (id uuid primary key default gen_random_uuid(), name text not null, category text not null check (category in ('government','private','tpa','cashless','vmc')), verified boolean default false, notes text, sort int default 0);
create table if not exists equipment (id uuid primary key default gen_random_uuid(), name text not null, maker text, model text, use text, exam text, who text, photo text, verified boolean default false, sort int default 0);
create table if not exists education_videos (id uuid primary key default gen_random_uuid(), title text not null, language text default 'en' check (language in ('en','hi','gu')), url text not null, section text, reviewed boolean default false, published boolean default false, created_at timestamptz default now());
create table if not exists speciality_overrides (slug text primary key, availability text check (availability in ('listed','unconfirmed','confirmed','not_offered')), notes text, updated_at timestamptz default now());

-- ── Assistant knowledge base (clinically reviewed answers only) ─────
create table if not exists knowledge_base (
  id uuid primary key default gen_random_uuid(),
  question text not null,
  answer text not null,
  language text not null default 'en',
  tags text[] default '{}',
  approved boolean not null default false,
  approved_by uuid references staff(user_id),
  updated_at timestamptz default now()
);

-- ── WhatsApp templates (must also be approved in Meta Business Manager) ─
create table if not exists wa_templates (
  name text primary key,
  purpose text not null,
  body_preview text not null,
  category text not null default 'UTILITY' check (category in ('UTILITY','MARKETING','AUTHENTICATION')),
  meta_status text default 'pending',
  enabled boolean default true
);

-- ── Automations, analytics, audit ───────────────────────────────────
create table if not exists automations (key text primary key, label text not null, enabled boolean not null default true, config jsonb default '{}'::jsonb, last_run_at timestamptz);
create table if not exists automation_logs (id bigserial primary key, automation text not null, status text not null, detail jsonb default '{}'::jsonb, created_at timestamptz default now());
create index if not exists automation_logs_created_idx on automation_logs(created_at desc);

create table if not exists site_events (id bigserial primary key, event text not null, path text, source text, data jsonb default '{}'::jsonb, created_at timestamptz default now());
create index if not exists site_events_created_idx on site_events(created_at desc);
create index if not exists site_events_event_idx on site_events(event, path);

create table if not exists gsc_daily (date date, page text, query text, clicks int, impressions int, ctr numeric, position numeric, primary key (date, page, query));

create table if not exists audit_logs (id bigserial primary key, actor uuid, action text not null, entity text, entity_id text, detail jsonb default '{}'::jsonb, created_at timestamptz default now());

create table if not exists chat_sessions (id uuid primary key default gen_random_uuid(), language text, page text, turns int default 0, escalated boolean default false, urgent_flag boolean default false, lead_id uuid references leads(id), created_at timestamptz default now());

-- ── updated_at triggers ──────────────────────────────────────────────
create or replace function touch_updated_at() returns trigger language plpgsql as $$ begin new.updated_at = now(); return new; end $$;
drop trigger if exists t_leads on leads; create trigger t_leads before update on leads for each row execute function touch_updated_at();
drop trigger if exists t_referrals on referrals; create trigger t_referrals before update on referrals for each row execute function touch_updated_at();
drop trigger if exists t_posts on posts; create trigger t_posts before update on posts for each row execute function touch_updated_at();

-- ── Row-level security ───────────────────────────────────────────────
do $$ declare t text; begin
  foreach t in array array['staff','leads','lead_activities','tasks','referrers','referrals','referral_files','topic_ideas','posts','testimonials','site_settings','insurers','equipment','education_videos','speciality_overrides','knowledge_base','wa_templates','automations','automation_logs','site_events','gsc_daily','audit_logs','chat_sessions']
  loop execute format('alter table %I enable row level security', t); end loop;
end $$;

-- Staff can read their own row; admins manage staff.
drop policy if exists staff_self on staff; create policy staff_self on staff for select using (user_id = auth.uid() or is_staff(array['admin']::staff_role[]));
drop policy if exists staff_admin on staff; create policy staff_admin on staff for all using (is_staff(array['admin']::staff_role[]));

-- CRM: reception + doctors + admin
drop policy if exists leads_rw on leads; create policy leads_rw on leads for all using (is_staff(array['reception','doctor']::staff_role[]));
drop policy if exists acts_rw on lead_activities; create policy acts_rw on lead_activities for all using (is_staff(array['reception','doctor']::staff_role[]));
drop policy if exists tasks_rw on tasks; create policy tasks_rw on tasks for all using (is_staff(array['reception','doctor','referral_desk']::staff_role[]));
-- Referrals: referral desk + doctors + admin
drop policy if exists ref_rw on referrals; create policy ref_rw on referrals for all using (is_staff(array['referral_desk','doctor']::staff_role[]));
drop policy if exists refr_rw on referrers; create policy refr_rw on referrers for all using (is_staff(array['referral_desk','doctor']::staff_role[]));
drop policy if exists reff_rw on referral_files; create policy reff_rw on referral_files for all using (is_staff(array['referral_desk','doctor']::staff_role[]));
-- Content: editors + doctors (reviewers) + admin
drop policy if exists posts_rw on posts; create policy posts_rw on posts for all using (is_staff(array['content_editor','doctor']::staff_role[]));
drop policy if exists topics_rw on topic_ideas; create policy topics_rw on topic_ideas for all using (is_staff(array['content_editor','doctor']::staff_role[]));
drop policy if exists kb_rw on knowledge_base; create policy kb_rw on knowledge_base for all using (is_staff(array['content_editor','doctor']::staff_role[]));
-- Everything else: admin only via is_staff(admin); service role bypasses RLS for server routes.
do $$ declare t text; begin
  foreach t in array array['testimonials','site_settings','insurers','equipment','education_videos','speciality_overrides','wa_templates','automations','automation_logs','site_events','gsc_daily','audit_logs','chat_sessions']
  loop
    execute format('drop policy if exists %I on %I', t||'_admin', t);
    execute format('create policy %I on %I for all using (is_staff(array[''admin'']::staff_role[]))', t||'_admin', t);
  end loop;
end $$;

-- ── Private storage bucket for referral reports ─────────────────────
insert into storage.buckets (id, name, public) values ('referral-reports', 'referral-reports', false) on conflict (id) do nothing;

-- ── Seed: automations & WhatsApp templates ──────────────────────────
insert into automations (key, label) values
 ('lead_crm_entry','New lead → CRM entry'),
 ('reception_email','New lead → reception notification (email)'),
 ('wa_enquiry_ack','New lead → WhatsApp acknowledgement'),
 ('wa_appointment_confirmation','Appointment booked → confirmation'),
 ('wa_appointment_reminder','Appointment approaching → reminder (24h before)'),
 ('missed_appointment_task','Missed appointment → follow-up task'),
 ('unanswered_lead_alert','Unanswered enquiry (2h, OPD hours) → staff alert'),
 ('referral_notification','New referral → referral desk notification'),
 ('blog_publish_scheduled','Approved blog → scheduled publication'),
 ('blog_social_drafts','Published blog → social media drafts'),
 ('daily_enquiry_report','Daily enquiry report → administrator'),
 ('weekly_content_calendar','Weekly content calendar → administrator'),
 ('monthly_seo_report','Monthly SEO & conversion report → administrator'),
 ('gsc_sync','Search Console performance → SEO dashboard')
on conflict (key) do nothing;

insert into wa_templates (name, purpose, body_preview) values
 ('enquiry_ack','Acknowledge a new enquiry','Hello {{1}}, thank you for contacting Drashya Eye Hospital. Your request ({{2}}) has been received. Our team will call you during OPD hours (Mon–Sat 10am–2pm, 5:30–8:30pm). For emergencies call +91 90994 88860.'),
 ('appointment_confirmation','Confirm appointment','Hello {{1}}, your appointment at Drashya Eye Hospital is confirmed for {{2}}. Address: 7-A Wagheshwari Society, 1st floor, beside SBI, VIP Road, Karelibaug. Reply to reschedule.'),
 ('appointment_reminder','Reminder 24h before','Reminder: {{1}}, your appointment at Drashya Eye Hospital is on {{2}}. Please bring your glasses and previous reports. If your eyes will be dilated, avoid driving back.'),
 ('missed_followup','After a missed appointment','Hello {{1}}, we missed you at Drashya Eye Hospital today. Reply here or call +91 90994 88860 to choose a new time.'),
 ('location_share','Send location','Drashya Eye Hospital, 7-A Wagheshwari Society, 1st floor, beside SBI, VIP Road, Karelibaug, Vadodara. Map: {{1}}')
on conflict (name) do nothing;

insert into site_settings (key, value) values
 ('contact', '{"phone":"+91 90994 88860","phoneAlt":"+91 98794 58860","whatsapp":"919099488860"}'),
 ('hours', '{"opd":"Monday – Saturday · 10:00 am – 2:00 pm and 5:30 pm – 8:30 pm","emergency":"24×7"}')
on conflict (key) do nothing;
