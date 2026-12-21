# Phase report — 20 Dec 2026

Legend: ✅ working now · 🔑 built, needs credentials · ⏳ needs hospital input

| Phase | Built | Working now | Needs credentials | Still to do / verify | How to test |
|---|---|---|---|---|---|
| 1 Research & IA | Findings + site map (`INFORMATION-ARCHITECTURE.md`) | ✅ | — | ⏳ legacy site is parked | — |
| 2 Design & homepage | Navy/turquoise design system, mobile-first, real photos, mobile action bar | ✅ | — | ⏳ professional photos of equipment, Dr. Taral Shah photo; confirm which doctor is in the supplied portraits | Open `/` at 390 px and 1440 px |
| 3 Pages | 39 speciality + emergency, 17 symptom, 11 locality, doctors, facilities, technology, insurance, FAQ, education, contact, booking, legal | ✅ 108 static pages | — | ⏳ clinical review of all medical copy; confirm availability of the 13 "unconfirmed" specialities; postcode & map pin | Browse; every page has unique title/description |
| SEO | MedicalClinic/LocalBusiness, Physician, MedicalWebPage, MedicalProcedure, FAQ (visible only), Breadcrumb schema; sitemap; robots (AI crawlers allowed); canonicals; llms.txt | ✅ | 🔑 GSC/Bing verification codes, GA4 ID | Link website from GBP with `?utm_source=gbp` | Rich Results Test on any treatment page |
| 4 Database & CMS | `supabase/schema.sql`: 23 tables, RLS on all, roles, audit log, private storage | ✅ code | 🔑 Supabase project | Add staff users | Run schema, add staff row, sign in at `/admin` |
| 5 CRM | Leads with source attribution, pipeline, assignment, follow-ups, notes, tasks, CSV export, dashboard (today/growth/content/CRM) | ✅ (demo data until DB) | 🔑 Supabase | — | Submit a form → lead appears in `/admin/leads` |
| 6 WhatsApp & appointments | wa.me on every page with page-specific text; Cloud API: ack, confirmation, reminder, missed follow-up, inbound menu, STOP opt-out, human handover task, signature check | ✅ click-to-chat | 🔑 Meta WhatsApp Business API + template approval | Submit the 5 templates in `wa_templates` to Meta | Message the number after webhook is set |
| 7 AI chat & voice | EN/HI/GU text + voice (browser speech), mute, emergency triage before AI, PII redaction, retrieval-only answers, booking inside chat, human handover | ✅ rule-based mode now | 🔑 `ANTHROPIC_API_KEY` for free-form answers | Clinicians to approve KB answers | Ask "I suddenly can't see" → emergency card |
| 8 Blog & SEO engine | 10-ideas generator, AI drafts (FAQs, meta, links, images, social captions, reviewer checklist), editorial calendar, review → approve → schedule → publish; DB blocks unreviewed publishing; GSC sync | ✅ workflow | 🔑 Anthropic, GSC service account | Assign `is_clinical_reviewer` to doctors | Generate ideas → AI draft → submit → approve as reviewer |
| 9 Referral portal | Registration-by-referral, specialty options, consented report upload (private bucket, 2-min signed links), tracking by code, feedback only if authorised, no-inducement statement | ✅ form | 🔑 Supabase | — | Submit referral → track at `/refer-a-patient/status` |
| 10 Test, secure, deploy | Zod validation, honeypot, rate limits, optional Turnstile, security headers/HSTS, cron secret, audit logs; mobile + desktop journey tested | ✅ build passes | 🔑 Vercel, domain DNS | Load test after launch | See `DEPLOYMENT.md` |

**Honesty notes:** no testimonials, ratings, statistics, insurer names or equipment models are presented as verified. Demo CRM data exists only in demo mode and every record is labelled "DEMO". Phone/hours were confirmed by the hospital on 20 Dec 2026.
