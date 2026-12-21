import 'server-only';
import { site, doctors } from './site';
import { specialities } from '@/content/specialities';
import { symptoms } from '@/content/symptoms';
import { db } from './supabase';

export type Lang = 'en' | 'hi' | 'gu';
type Link = { label: string; href: string };
export type Reply = { reply: string; urgent?: boolean; links?: Link[]; offerBooking?: boolean; mode: 'ai' | 'rules' };

// ── 1. Emergency triage runs BEFORE any AI call, in all three languages ──
const URGENT = [
  /sudden(ly)?\s+(loss|lost|losing|blind|can'?t see|cannot see|dark|black)/i, /lost (my )?(vision|sight)/i, /can(no|')t see (anything|at all)/i,
  /chemical|acid|alkali|lime|chuna|bleach|cement|battery|splash/i, /(eye )?(injury|injured|trauma|hit|punctur|stabbed|cracker|firework)/i,
  /curtain|shadow (over|across)|flashes? (and|with) floaters|shower of floaters/i, /severe (eye )?pain/i, /blood (in|inside) (my )?eye/i,
  /अचानक.*(दिख|नज़र|नजर)|दिखना बंद|आँख में (चोट|केमिकल|चूना)|तेज़ दर्द/, /અચાનક.*(દેખા|દ્રષ્ટિ)|દેખાતું બંધ|આંખમાં (ઈજા|કેમિકલ|ચૂનો)|ખૂબ દુખાવો/,
];
const URGENT_REPLY: Record<Lang, string> = {
  en: `This may be an eye emergency. Please call Drashya Eye Hospital now on ${site.phone} (24×7) or go to the nearest emergency department. If a chemical has entered the eye, rinse it with clean running water for 15–20 minutes first, then come in. Call 108 for an ambulance.`,
  hi: `यह आँख की इमरजेंसी हो सकती है। कृपया अभी द्रश्य आई हॉस्पिटल को ${site.phone} पर कॉल करें (24×7) या नज़दीकी इमरजेंसी में जाएँ। आँख में केमिकल गया हो तो पहले 15–20 मिनट साफ़ बहते पानी से धोएँ। एम्बुलेंस के लिए 108 डायल करें।`,
  gu: `આ આંખની ઇમરજન્સી હોઈ શકે છે. કૃપા કરીને હમણાં દ્રશ્ય આઈ હોસ્પિટલને ${site.phone} પર કૉલ કરો (24×7) અથવા નજીકની ઇમરજન્સીમાં જાઓ. આંખમાં કેમિકલ ગયું હોય તો પહેલાં 15–20 મિનિટ સ્વચ્છ વહેતા પાણીથી ધોવો. એમ્બ્યુલન્સ માટે 108.`,
};
export const isUrgent = (t: string) => URGENT.some((r) => r.test(t));

// ── 2. Redact identifiers before anything leaves our server ──
export const redact = (t: string) =>
  t.replace(/(\+?\d[\d\s-]{8,}\d)/g, '[number]').replace(/[\w.+-]+@[\w-]+\.[\w.]+/g, '[email]');

// ── 3. Retrieval over clinically-reviewed site content + approved KB ──
const docs = [
  ...specialities.map((s) => ({ title: s.title, href: s.slug === 'emergency-eye-care' ? '/emergency-eye-care' : `/eye-treatments/${s.slug}`, urgent: s.urgent || '', text: [s.summary, ...s.sections.map((x) => `${x.heading}: ${x.body || ''} ${(x.bullets || []).join('; ')}`), ...s.faqs.map((f) => `Q: ${f.q} A: ${f.a}`)].join('\n'), availability: s.availability })),
  ...symptoms.map((s) => ({ urgent: `Seek urgent care for: ${s.urgentSigns.join('; ')}.`, title: s.title, href: `/symptoms/${s.slug}`, text: [s.intro, `May indicate: ${s.mayIndicate.join(', ')}`, `See a doctor: ${s.whenToConsult.join('; ')}`, `Urgent signs: ${s.urgentSigns.join('; ')}`].join('\n'), availability: 'listed' as const })),
];
const SYN: Record<string, string[]> = {
  cataract: ['motiyabind', 'motiya', 'मोतियाबिंद', 'મોતિયો', 'મોતિયાબિંદ', 'cloudy', 'lens'],
  glaucoma: ['kala motia', 'काला मोतिया', 'ઝામર', 'pressure'],
  lasik: ['laser', 'spectacle removal', 'specs removal', 'chashma', 'चश्मा', 'ચશ્મા'],
  diabetic: ['sugar', 'diabetes', 'मधुमेह', 'ડાયાબિટીસ'],
  retina: ['parda', 'पर्दा', 'પડદો'],
  child: ['kid', 'son', 'daughter', 'बच्चा', 'બાળક'],
};
function score(q: string, d: (typeof docs)[number]) {
  const ql = q.toLowerCase();
  let s = 0;
  if (ql.includes(d.title.toLowerCase())) s += 10;
  for (const w of ql.split(/[^\p{L}\p{N}]+/u).filter((w) => w.length > 3)) if (d.text.toLowerCase().includes(w) || d.title.toLowerCase().includes(w)) s += 1;
  for (const [k, vs] of Object.entries(SYN)) if (vs.some((v) => ql.includes(v)) && (d.title.toLowerCase().includes(k) || d.text.toLowerCase().includes(k))) s += 5;
  return s;
}
export function retrieve(q: string, n = 3) {
  return docs.map((d) => ({ d, s: score(q, d) })).filter((x) => x.s >= 2).sort((a, b) => b.s - a.s).slice(0, n).map((x) => x.d);
}

async function approvedKb(q: string, lang: Lang) {
  const c = db();
  if (!c) return [];
  const { data } = await c.from('knowledge_base').select('question,answer').eq('approved', true).eq('language', lang).limit(200);
  const ql = q.toLowerCase();
  return (data || []).filter((r) => r.question.toLowerCase().split(/\s+/).filter((w: string) => w.length > 3).some((w: string) => ql.includes(w))).slice(0, 4);
}

// ── 4. Facts the assistant may state ──
const FACTS = `
Hospital: ${site.name} ("${site.tagline}"), Vadodara, Gujarat, India.
Address: ${site.address.full} — 1st floor, beside SBI. Google Maps: ${site.address.mapsUrl}
Phone/WhatsApp: ${site.phone}, alternate ${site.phoneAlt}.
OPD: ${site.hours.opd}. Sunday OPD closed. Emergency: ${site.hours.emergency}.
Doctors: ${doctors.map((d) => `${d.name} (${d.verified ? d.qualifications : 'qualifications being verified'}, ${d.role})`).join('; ')}.
Insurance: V.M.C.-approved hospital — cashless facility for eligible Vadodara Municipal Corporation employees. Mediclaim/TPA assistance; cashless approval always depends on insurer, policy and pre-authorisation. Specific insurer/TPA tie-ups are being verified — do not name any.
Services listed by the hospital: eye examination and diagnostics, cataract (phaco) and refractive surgery (LASIK offered in association with Ultimate Vision Laser Centre — details being verified), retina and glaucoma services, paediatric eye care, emergency eye services.
Booking: website /book-appointment, WhatsApp, or phone. Online requests are confirmed by a phone call from reception.
Doctor referrals: /refer-a-patient. Insurance check: /insurance.`;

const LANG_NAME: Record<Lang, string> = { en: 'English', hi: 'Hindi (Devanagari script)', gu: 'Gujarati (Gujarati script)' };

function system(lang: Lang, context: string) {
  return `You are "Drashya Eye Care Assistant", the website assistant of ${site.name}. Reply in ${LANG_NAME[lang]}. Keep replies short (2–5 sentences), warm and plain-language; replies may be read aloud.

HARD SAFETY RULES — never break these:
- You are an AI assistant, NOT an ophthalmologist or doctor. Say so if asked.
- Never diagnose, never say what a specific person "has", never interpret images or reports as a diagnosis.
- Never prescribe or suggest medicines, doses or eye drops; never advise starting, stopping or changing any medication.
- Never recommend for or against surgery for an individual; explain that the ophthalmologist decides after examination.
- For sudden vision loss, eye injury, chemical exposure, severe pain, flashes with floaters, or a curtain over vision: tell them to call ${site.phone} (24×7) or go to the nearest emergency now.
- Use ONLY the hospital facts and reference material below for medical and hospital information. If the answer isn't there, say you're not sure and offer to connect them to the team (call/WhatsApp) — do not guess. Never invent prices, insurer names, equipment, doctors or qualifications.
- If a service is marked "availability being confirmed", say it must be confirmed with the hospital.
- Do not ask for or repeat personal identifiers. To book, tell them to tap "Book" in the chat.
- Whenever a doctor's examination is needed, say so clearly.

HOSPITAL FACTS:${FACTS}

REFERENCE MATERIAL (clinically reviewed site content):
${context || '(none matched)'}
`;
}

// ── 5. Rule-based fallback (works with no AI key) ──
const R = {
  hours: { en: `OPD: Monday–Saturday, 10:00 am–2:00 pm and 5:30–8:30 pm. Emergency eye care is available 24×7 on ${site.phone}.`, hi: `ओपीडी: सोमवार–शनिवार, सुबह 10 से दोपहर 2 और शाम 5:30 से 8:30। इमरजेंसी 24×7: ${site.phone}`, gu: `ઓપીડી: સોમવાર–શનિવાર, સવારે 10 થી બપોરે 2 અને સાંજે 5:30 થી 8:30. ઇમરજન્સી 24×7: ${site.phone}` },
  where: { en: `We are at ${site.address.full}, on the 1st floor beside SBI. Tap Directions to open Google Maps.`, hi: `पता: 7-A, वाघेश्वरी सोसायटी, पहली मंज़िल, SBI के पास, VIP रोड, कारेलीबाग, वडोदरा।`, gu: `સરનામું: 7-A, વાઘેશ્વરી સોસાયટી, પહેલો માળ, SBI ની બાજુમાં, VIP રોડ, કારેલીબાગ, વડોદરા.` },
  insurance: { en: 'Drashya is a V.M.C.-approved hospital with cashless facility for eligible VMC employees. For other insurance or TPAs, cashless approval depends on your insurer and policy — use the insurance eligibility form and our desk will guide you.', hi: 'द्रश्य VMC मान्य अस्पताल है — पात्र VMC कर्मचारियों के लिए कैशलेस सुविधा। अन्य बीमा/TPA के लिए मंज़ूरी बीमा कंपनी और पॉलिसी पर निर्भर है।', gu: 'દ્રશ્ય VMC માન્ય હોસ્પિટલ છે — પાત્ર VMC કર્મચારીઓ માટે કેશલેસ સુવિધા. અન્ય વીમા/TPA માટે મંજૂરી વીમા કંપની અને પોલિસી પર આધાર રાખે છે.' },
  book: { en: 'Sure — please fill in the short request form below, and reception will call you to confirm a time.', hi: 'ज़रूर — नीचे छोटा फ़ॉर्म भरें, रिसेप्शन आपको समय कन्फ़र्म करने के लिए कॉल करेगा।', gu: 'ચોક્કસ — નીચે નાનું ફોર્મ ભરો, રિસેપ્શન તમને સમય કન્ફર્મ કરવા કૉલ કરશે.' },
  human: { en: `Of course. You can call reception on ${site.phone} or tap WhatsApp below to chat with our team.`, hi: `ज़रूर। रिसेप्शन को ${site.phone} पर कॉल करें या नीचे WhatsApp दबाएँ।`, gu: `ચોક્કસ. રિસેપ્શનને ${site.phone} પર કૉલ કરો અથવા નીચે WhatsApp દબાવો.` },
  unknown: { en: `I'm not sure about that. Our team can help — call ${site.phone} or tap WhatsApp below.`, hi: `मुझे इसकी पक्की जानकारी नहीं है। कृपया ${site.phone} पर कॉल करें या WhatsApp करें।`, gu: `મને આ વિશે ચોક્કસ માહિતી નથી. કૃપા કરીને ${site.phone} પર કૉલ કરો અથવા WhatsApp કરો.` },
};

function rules(q: string, lang: Lang): Reply {
  const t = q.toLowerCase();
  if (/time|timing|open|close|hours|sunday|opd|समय|ओपीडी|સમય|ઓપીડી/.test(t)) return { reply: R.hours[lang], mode: 'rules' };
  if (/where|address|reach|location|direction|map|कहाँ|पता|पहुँच|ક્યાં|સરનામ|પહોંચ/.test(t)) return { reply: R.where[lang], links: [{ label: 'Directions', href: site.address.mapsUrl }], mode: 'rules' };
  if (/insur|cashless|mediclaim|tpa|vmc|बीमा|कैशलेस|વીમ|કેશલેસ/.test(t)) return { reply: R.insurance[lang], links: [{ label: 'Check eligibility', href: '/insurance' }], mode: 'rules' };
  if (/book|appointment|अपॉइंटमेंट|એપોઇન્ટમેન્ટ/.test(t)) return { reply: R.book[lang], offerBooking: true, mode: 'rules' };
  if (/human|person|staff|reception|talk to|call me|इंसान|बात|વાત/.test(t)) return { reply: R.human[lang], mode: 'rules' };
  if (/doctor|dr\.?|डॉक्टर|ડૉક્ટર/.test(t) && !/should|need|कब/.test(t)) return { reply: `Consultations at Drashya Eye Hospital are with ${doctors.map((d) => `${d.name}${d.verified ? ` (${d.qualifications}), ${d.role}` : ''}`).join(' and ')}.`, links: [{ label: 'Dr. Kuntal Shah', href: '/doctors/dr-kuntal-shah' }], mode: 'rules' };
  const hits = retrieve(q, 2);
  if (hits.length) {
    const h = hits[0];
    const first = h.text.split('\n')[0];
    const avail = h.availability === 'unconfirmed' ? ' Availability of this service at Drashya is being confirmed — please check with the team.' : '';
    const msg = lang === 'en'
      ? `${first}${avail}${h.urgent ? ` ${h.urgent}` : ''} This is general information — only an eye examination can tell what applies to you.`
      : `${R.unknown[lang]} (${h.title})`;
    return { reply: msg, links: hits.map((x) => ({ label: x.title, href: x.href })), offerBooking: false, mode: 'rules' };
  }
  return { reply: R.unknown[lang], mode: 'rules' };
}

// ── 6. Main entry ──
export async function answer(messages: { role: 'user' | 'assistant'; content: string }[], lang: Lang): Promise<Reply> {
  const last = messages[messages.length - 1]?.content || '';
  if (isUrgent(last)) return { reply: URGENT_REPLY[lang], urgent: true, links: [{ label: 'Emergency guidance', href: '/emergency-eye-care' }], mode: 'rules' };

  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) return rules(last, lang);

  const hits = retrieve(messages.filter((m) => m.role === 'user').slice(-2).map((m) => m.content).join(' '), 3);
  const kb = await approvedKb(last, lang);
  const context = [
    ...hits.map((h) => `### ${h.title} (${h.href})${h.availability === 'unconfirmed' ? ' [availability being confirmed]' : ''}\n${h.text}`),
    ...kb.map((k) => `### Approved answer\nQ: ${k.question}\nA: ${k.answer}`),
  ].join('\n\n');

  try {
    const r = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'x-api-key': key, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
      body: JSON.stringify({
        model: process.env.ANTHROPIC_MODEL || 'claude-haiku-5-5',
        max_tokens: 400,
        system: system(lang, context),
        messages: messages.map((m) => ({ role: m.role, content: redact(m.content) })),
      }),
      signal: AbortSignal.timeout(20000),
    });
    if (!r.ok) throw new Error(`AI ${r.status}`);
    const j = (await r.json()) as { content: { type: string; text?: string }[] };
    const text = j.content.filter((c) => c.type === 'text').map((c) => c.text).join('').trim();
    const wantsBooking = /book|appointment|अपॉइंटमेंट|એપોઇન્ટમેન્ટ/i.test(last);
    return { reply: text || R.unknown[lang], links: hits.slice(0, 2).map((h) => ({ label: h.title, href: h.href })), offerBooking: wantsBooking, mode: 'ai' };
  } catch {
    return rules(last, lang); // graceful fallback
  }
}
