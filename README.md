# Drashya Eye Hospital — besteyehospitalvadodara.com

Patient-acquisition website, CRM, referral portal, AI voice/chat assistant and clinically-gated blog engine for Drashya Eye Hospital, VIP Road, Karelibaug, Vadodara.

**Stack:** Next.js 15 (App Router, TypeScript, Tailwind) · Supabase (PostgreSQL, Auth, Storage, RLS) · Anthropic Claude (assistant + blog drafts) · WhatsApp Business Cloud API · Resend email · GA4 · Google Search Console · Vercel (hosting + cron).

```bash
npm install
cp .env.example .env.local   # fill in what you have; everything else degrades gracefully
npm run dev                  # http://localhost:3000   ·   admin: /admin
```

Docs: `docs/PHASE-REPORT.md` (status of every phase), `docs/DEPLOYMENT.md` (go-live steps, keys, backups), `docs/INFORMATION-ARCHITECTURE.md`.

## Where to edit things
| What | File (until the CMS tables take over) |
|---|---|
| Phone, WhatsApp, address, hours | `src/lib/site.ts` or env vars |
| Doctors | `src/lib/site.ts` → `doctors` |
| 40 speciality pages | `src/content/specialities.ts` (`availability: 'listed' | 'unconfirmed'`) |
| 17 symptom pages | `src/content/symptoms.ts` |
| 11 locality pages | `src/content/localities.ts` |
| Equipment | `src/content/equipment.ts` |
| Insurance categories | `src/app/(site)/insurance/page.tsx` |
| Blog, leads, referrals, testimonials, automations | Admin dashboard (database) |
