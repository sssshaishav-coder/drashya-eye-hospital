import 'server-only';
import { specialities } from '@/content/specialities';
import { symptoms } from '@/content/symptoms';
import { localities } from '@/content/localities';
import { site } from './site';

export const BLOG_CATEGORIES = ['Cataract Awareness', 'Retina Awareness', 'Diabetic Eye Care', 'Glaucoma Awareness', 'LASIK and Vision Correction', "Children's Eye Health", 'Eye Health for Senior Citizens', 'Computer and Mobile Screen Eye Care', 'Common Eye Symptoms', 'Eye Surgery Education', 'Seasonal Eye Care', 'Frequently Asked Eye Questions'];

const LINKABLE = [
  ...specialities.map((s) => `${s.title}: ${s.slug === 'emergency-eye-care' ? '/emergency-eye-care' : `/eye-treatments/${s.slug}`}`),
  ...symptoms.map((s) => `${s.title}: /symptoms/${s.slug}`),
  'Insurance & cashless: /insurance', 'Book appointment: /book-appointment', 'Refer a patient: /refer-a-patient',
].join('\n');

async function claude(system: string, user: string, maxTokens = 4000) {
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) throw new Error('AI is not connected yet (ANTHROPIC_API_KEY pending).');
  const r = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'x-api-key': key, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
    body: JSON.stringify({ model: process.env.ANTHROPIC_CONTENT_MODEL || 'claude-sonnet-5-5', max_tokens: maxTokens, system, messages: [{ role: 'user', content: user }] }),
    signal: AbortSignal.timeout(120000),
  });
  if (!r.ok) throw new Error(`AI error ${r.status}`);
  const j = (await r.json()) as { content: { type: string; text?: string }[] };
  const text = j.content.map((c) => c.text || '').join('');
  const m = text.match(/\{[\s\S]*\}|\[[\s\S]*\]/);
  if (!m) throw new Error('AI returned an unexpected format');
  return JSON.parse(m[0]);
}

const RULES = `You write patient-education content for ${site.name}, an eye hospital on VIP Road, Karelibaug, Vadodara, Gujarat, India.
Rules: accurate, mainstream ophthalmology only; plain language (reading age ~12); Indian context; no fear-mongering; no guarantees of outcomes; no prices; no medicine names, doses or self-treatment advice; never tell readers to start or stop medicines; never recommend surgery for an individual — say the ophthalmologist decides after examination; include when-to-seek-urgent-care where relevant; do not invent hospital statistics, equipment, doctors or insurer tie-ups; no keyword stuffing; local references only where genuinely useful.
Everything you write is a DRAFT that an ophthalmologist must review before publication.`;

export async function generateIdeas(existingTitles: string[], n = 10) {
  return claude(RULES, `Suggest ${n} new blog topics that real patients in Vadodara search for. Avoid overlap with these existing titles:\n${existingTitles.slice(0, 200).join('\n') || '(none)'}\n
Spread across categories: ${BLOG_CATEGORIES.join('; ')}. Localities we serve: ${localities.map((l) => l.name).join(', ')}.
Return ONLY a JSON array of objects with keys: title, category (one of the categories exactly), search_intent (informational|commercial|local), primary_keyword, secondary_keywords (array of 3–5), local_relevance (one short sentence or "").`, 2500) as Promise<{ title: string; category: string; search_intent: string; primary_keyword: string; secondary_keywords: string[]; local_relevance: string }[]>;
}

export async function generateDraft(idea: { title: string; category: string; primary_keyword?: string | null; secondary_keywords?: string[] | null }) {
  return claude(RULES, `Write a draft article.
Title idea: ${idea.title}
Category: ${idea.category}
Primary keyword: ${idea.primary_keyword || ''}
Secondary keywords: ${(idea.secondary_keywords || []).join(', ')}

Pages you may link to (use 2–5 relevant internal links in Markdown, exact paths only):
${LINKABLE}

Return ONLY a JSON object with keys:
title (≤ 70 chars), slug (kebab-case, ≤ 60 chars), excerpt (≤ 160 chars),
body_md (900–1400 words; Markdown with ## and ### headings, short paragraphs, bullet lists; include a "When to see an eye doctor" section and end with a gentle invitation to book at Drashya Eye Hospital, VIP Road, Karelibaug),
meta_title (≤ 60 chars), meta_description (140–160 chars),
faqs (array of 3–5 {q, a}),
internal_links (array of {anchor, href}),
image_suggestions (array of 2–3 {description, alt_text} — prefer diagrams or genuine hospital photos, never stock photos of fake doctors),
social_captions ({instagram, facebook, whatsapp} — each ≤ 300 chars, no medical claims, include a call to book),
clinical_review_notes (array of specific statements the reviewing ophthalmologist should double-check).`, 8000);
}
