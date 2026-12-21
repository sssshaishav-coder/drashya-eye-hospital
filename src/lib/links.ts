import { specialities } from '@/content/specialities';
import { symptoms } from '@/content/symptoms';
import { site } from './site';

const pages: Record<string, { title: string; href: string }> = {
  insurance: { title: 'Insurance & Cashless Facilities', href: '/insurance' },
};

/** Resolves a related slug to a link across specialities, symptoms and static pages. */
export function resolve(slug: string) {
  const sp = specialities.find((s) => s.slug === slug);
  if (sp) return { title: sp.title, href: `/eye-treatments/${sp.slug}`, text: sp.summary };
  const sy = symptoms.find((s) => s.slug === slug);
  if (sy) return { title: sy.title, href: `/symptoms/${sy.slug}`, text: sy.intro };
  if (pages[slug]) return { ...pages[slug], text: '' };
  return null;
}

/** Page-aware WhatsApp prefilled messages, passed to the client action bar. */
export function buildWaMap() {
  const m: Record<string, string> = {};
  for (const s of specialities) m[`/eye-treatments/${s.slug}`] = s.waMessage || `Hello, I would like to enquire about ${s.title.toLowerCase()} at ${site.name}.`;
  for (const s of symptoms) m[`/symptoms/${s.slug}`] = `Hello, I have ${s.title.toLowerCase()} and would like to book an eye examination at ${site.name}.`;
  m['/insurance'] = `Hello, I would like to check insurance / cashless eligibility at ${site.name}.`;
  m['/refer-a-patient'] = `Hello, I am a doctor and would like to refer a patient to ${site.name}.`;
  m['/emergency-eye-care'] = `URGENT: I have an eye emergency and need help at ${site.name}.`;
  m['/contact'] = `Hello, I would like directions to ${site.name}.`;
  return m;
}
