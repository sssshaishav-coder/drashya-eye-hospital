# Deployment, configuration & maintenance

## 1. Supabase (≈15 min)
1. Create a project in **Mumbai (ap-south-1)**.
2. SQL editor → run `supabase/schema.sql`.
3. Authentication → Email: enable magic link; disable public sign-ups.
4. Add staff: Authentication → Users → Invite. Then in SQL:
   `insert into staff (user_id, full_name, role, is_clinical_reviewer) values ('<uuid>', 'Dr. Kuntal Shah', 'admin', true);`
   Roles: `admin`, `reception`, `doctor`, `content_editor`, `referral_desk`.
5. Copy URL, anon key, service-role key into env vars.

## 2. Vercel
1. Import the repo, framework Next.js, region `bom1` (in `vercel.json`).
2. Add all env vars from `.env.example`. Set `CRON_SECRET` (Vercel sends it to `/api/cron/*`).
3. Domains → add `besteyehospitalvadodara.com` and `www`. At the registrar set `A @ 76.76.21.21` and `CNAME www cname.vercel-dns.com`.

## 3. WhatsApp Business Cloud API
Meta Business Manager → WhatsApp → add +91 90994 88860 (it must not be active in the regular WhatsApp app; migrate or use a new number). Create a permanent System User token → `WHATSAPP_TOKEN`; copy Phone number ID. Webhook URL `https://besteyehospitalvadodara.com/api/whatsapp/webhook`, verify token = `WHATSAPP_VERIFY_TOKEN`, subscribe to `messages`. Submit the 5 templates in table `wa_templates` as **Utility** templates (language: English). Until then, all click-to-WhatsApp buttons already work via wa.me.

## 4. Other keys
- **Anthropic**: console.anthropic.com → API key → `ANTHROPIC_API_KEY`. Sign a DPA; no patient identifiers are sent (redaction in `src/lib/assistant.ts`).
- **Resend**: verify the domain, create key, set `RECEPTION_EMAIL`.
- **GA4**: create property → `NEXT_PUBLIC_GA4_ID`. Mark `form_submit`, `whatsapp_click`, `call_click` as key events.
- **Search Console**: add Domain property; put the HTML-tag code in `NEXT_PUBLIC_GSC_VERIFICATION`; submit `/sitemap.xml`. For dashboard data, create a Google Cloud service account, add its email as a user on the property, paste its JSON (one line) into `GSC_SERVICE_ACCOUNT_JSON`.
- **Bing Webmaster**: import from GSC or set `NEXT_PUBLIC_BING_VERIFICATION`.
- **Turnstile** (optional CAPTCHA): add the site key to the forms if spam appears.

## 5. Google Business Profile (do not create a new listing)
- Website link: `https://besteyehospitalvadodara.com/?utm_source=gbp` and appointment link `.../book-appointment?utm_source=gbp` — the CRM then records these as **Google Maps** leads.
- Keep NAP identical to the site: *Drashya Eye Hospital, 7-A, Wagheshwari Society, 1st Floor, Beside SBI, VIP Road, Karelibaug, Vadodara*.
- Copy the "Ask for reviews" link into `NEXT_PUBLIC_GOOGLE_REVIEW_URL`. Never offer incentives for reviews.

## 6. Backups & maintenance
- Supabase Pro: daily backups + point-in-time recovery. Monthly: download a backup (`pg_dump`) to hospital storage.
- Weekly: check `/admin/automations` logs for errors; review content calendar.
- Monthly: dependency updates (`npm outdated`), review staff list, rotate tokens yearly.
- Rate limiting is per-instance; if spam grows, swap `src/lib/ratelimit.ts` for Upstash Redis.

## 7. Pre-launch checklist
- [ ] Clinical review of all 40 speciality and 17 symptom pages by Dr. Kuntal Shah
- [ ] Confirm availability of "unconfirmed" specialities (set in `specialities.ts`)
- [ ] Dr. Taral Shah qualifications and photo
- [ ] Confirm which doctor appears in the supplied portraits
- [ ] Postcode and exact map pin (`site.ts`)
- [ ] Equipment models; LASIK arrangement with Ultimate Vision Laser Centre; home-visit service
- [ ] Insurer / TPA list (only confirmed tie-ups)
- [ ] Legal review of privacy policy and terms
