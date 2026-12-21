'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { site, telLink, waLink } from '@/lib/site';
import { getAttribution, track } from '@/lib/client';
import { ChatIcon, CloseIcon, MicIcon, SendIcon, SpeakerIcon, MuteIcon, PhoneIcon, WhatsAppIcon } from './Icons';

type Msg = { role: 'user' | 'assistant'; content: string; urgent?: boolean; links?: { label: string; href: string }[] };
type Lang = 'en' | 'hi' | 'gu';
const LOCALE: Record<Lang, string> = { en: 'en-IN', hi: 'hi-IN', gu: 'gu-IN' };
const GREETING: Record<Lang, string> = {
  en: `Hello! I'm the Drashya Eye Care Assistant. I can help with timings, directions, services, insurance and booking. I'm not a doctor and can't diagnose — for that, our ophthalmologists will see you. How can I help?`,
  hi: 'नमस्ते! मैं द्रश्य आई केयर असिस्टेंट हूँ। मैं समय, रास्ता, सेवाएँ, बीमा और अपॉइंटमेंट में मदद कर सकता हूँ। मैं डॉक्टर नहीं हूँ और निदान नहीं कर सकता। मैं आपकी कैसे मदद करूँ?',
  gu: 'નમસ્તે! હું દ્રશ્ય આઈ કેર આસિસ્ટન્ટ છું. હું સમય, સરનામું, સેવાઓ, વીમો અને એપોઇન્ટમેન્ટમાં મદદ કરી શકું છું. હું ડૉક્ટર નથી અને નિદાન કરી શકતો નથી. હું તમારી કેવી રીતે મદદ કરું?',
};
const QUICK: Record<Lang, string[]> = {
  en: ['OPD timings', 'How do I reach the hospital?', 'Is cashless available?', 'Book an appointment'],
  hi: ['ओपीडी का समय', 'अस्पताल कैसे पहुँचें?', 'कैशलेस सुविधा है?', 'अपॉइंटमेंट बुक करें'],
  gu: ['ઓપીડી સમય', 'હોસ્પિટલ કેવી રીતે પહોંચવું?', 'કેશલેસ સુવિધા છે?', 'એપોઇન્ટમેન્ટ બુક કરો'],
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type SR = any;

export function Assistant() {
  const [open, setOpen] = useState(false);
  const [lang, setLang] = useState<Lang>('en');
  const [voiceOut, setVoiceOut] = useState(true);
  const [listening, setListening] = useState(false);
  const [busy, setBusy] = useState(false);
  const [input, setInput] = useState('');
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [showLead, setShowLead] = useState(false);
  const [leadDone, setLeadDone] = useState('');
  const usedVoice = useRef(false);
  const recRef = useRef<SR>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const srSupported = typeof window !== 'undefined' && !!((window as SR).SpeechRecognition || (window as SR).webkitSpeechRecognition);

  useEffect(() => {
    const h = () => setOpen(true);
    window.addEventListener('open-assistant', h);
    return () => window.removeEventListener('open-assistant', h);
  }, []);
  useEffect(() => { if (open && msgs.length === 0) setMsgs([{ role: 'assistant', content: GREETING[lang] }]); }, [open, lang, msgs.length]);
  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [msgs, showLead]);

  const speak = useCallback((text: string) => {
    if (!voiceOut || typeof speechSynthesis === 'undefined') return;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text.replace(/[*_#]/g, ''));
    u.lang = LOCALE[lang];
    const v = speechSynthesis.getVoices().find((x) => x.lang === LOCALE[lang]) || speechSynthesis.getVoices().find((x) => x.lang.startsWith(lang));
    if (v) u.voice = v;
    u.rate = 0.98;
    speechSynthesis.speak(u);
  }, [voiceOut, lang]);

  async function ask(text: string) {
    const q = text.trim();
    if (!q || busy) return;
    if (/book|appointment|अपॉइंटमेंट|એપોઇન્ટમેન્ટ/i.test(q) && q.split(' ').length <= 4) { setShowLead(true); }
    const next = [...msgs, { role: 'user' as const, content: q }];
    setMsgs(next); setInput(''); setBusy(true);
    try {
      const r = await fetch('/api/assistant', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ lang, messages: next.slice(-10).map(({ role, content }) => ({ role, content })), page: location.pathname }) });
      const j = await r.json();
      const m: Msg = { role: 'assistant', content: j.reply || 'Sorry, I could not answer that. Please call the hospital.', urgent: j.urgent, links: j.links };
      setMsgs((p) => [...p, m]);
      if (j.offerBooking) setShowLead(true);
      if (usedVoice.current) speak(m.content);
    } catch {
      setMsgs((p) => [...p, { role: 'assistant', content: `I'm having trouble connecting. Please call ${site.phone} or use WhatsApp.` }]);
    } finally { setBusy(false); }
  }

  function toggleMic() {
    if (listening) { recRef.current?.stop(); return; }
    const C = (window as SR).SpeechRecognition || (window as SR).webkitSpeechRecognition;
    if (!C) return;
    const rec = new C();
    rec.lang = LOCALE[lang]; rec.interimResults = true; rec.maxAlternatives = 1;
    let finalText = '';
    rec.onresult = (e: SR) => {
      let t = '';
      for (let i = 0; i < e.results.length; i++) { t += e.results[i][0].transcript; if (e.results[i].isFinal) finalText = t; }
      setInput(t);
    };
    rec.onend = () => { setListening(false); if (finalText) { usedVoice.current = true; ask(finalText); } };
    rec.onerror = () => setListening(false);
    recRef.current = rec; setListening(true); rec.start();
    track('voice_used', { lang });
  }

  async function submitLead(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const body = {
      name: fd.get('name'), mobile: fd.get('mobile'), speciality: fd.get('speciality') || 'General eye check-up',
      preferred_date: fd.get('preferred_date'), consent_contact: fd.get('consent') === 'on', consent_marketing: false,
      kind: 'appointment', channel: usedVoice.current ? 'voice_assistant' : 'website_chat', attribution: getAttribution(), page: location.pathname,
    };
    const r = await fetch('/api/leads', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    const j = await r.json();
    setLeadDone(r.ok ? (j.stored ? `Request received (ref ${j.ref}). Reception will call you during OPD hours.` : 'Request noted. Please also tap WhatsApp below so the team receives it immediately.') : (j.error || 'Could not submit — please call the hospital.'));
    if (r.ok) { setShowLead(false); track('form_submit', { kind: 'assistant' }); }
  }

  return (
    <>
      <button onClick={() => setOpen(true)} aria-label="Open Drashya Eye Care Assistant"
        className="fixed bottom-6 right-6 z-40 hidden h-14 w-14 items-center justify-center rounded-full bg-navy-800 text-white shadow-lg transition-transform hover:scale-105 lg:flex">
        <ChatIcon className="h-6 w-6" />
      </button>
      {open && (
        <div role="dialog" aria-label="Drashya Eye Care Assistant" className="fixed inset-0 z-50 flex flex-col bg-white sm:inset-auto sm:bottom-24 sm:right-6 sm:h-[640px] sm:max-h-[80vh] sm:w-[400px] sm:rounded-3xl sm:shadow-2xl sm:ring-1 sm:ring-navy-100">
          <div className="flex items-center justify-between gap-2 rounded-t-3xl bg-navy-900 px-4 py-3 text-white">
            <div className="flex items-center gap-2.5">
              <span className="iris h-8 w-8 rounded-full ring-2 ring-white/20" aria-hidden />
              <div><p className="text-sm font-semibold leading-tight">Drashya Eye Care Assistant</p><p className="text-[11px] text-teal-100">AI assistant · not a doctor</p></div>
            </div>
            <div className="flex items-center gap-1">
              <select aria-label="Language" value={lang} onChange={(e) => { setLang(e.target.value as Lang); setMsgs([]); }} className="rounded-lg bg-white/10 px-2 py-1 text-xs text-white">
                <option value="en" className="text-ink">English</option><option value="hi" className="text-ink">हिन्दी</option><option value="gu" className="text-ink">ગુજરાતી</option>
              </select>
              <button onClick={() => { setVoiceOut(!voiceOut); speechSynthesis?.cancel(); }} className="rounded-lg p-2 hover:bg-white/10" aria-label={voiceOut ? 'Mute voice replies' : 'Turn on voice replies'}>
                {voiceOut ? <SpeakerIcon className="h-4 w-4" /> : <MuteIcon className="h-4 w-4" />}
              </button>
              <button onClick={() => { setOpen(false); speechSynthesis?.cancel(); }} className="rounded-lg p-2 hover:bg-white/10" aria-label="Close assistant"><CloseIcon className="h-4 w-4" /></button>
            </div>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto bg-navy-50/40 px-4 py-4" aria-live="polite">
            {msgs.map((m, i) => (
              <div key={i} className={m.role === 'user' ? 'flex justify-end' : ''}>
                <div className={`max-w-[88%] whitespace-pre-line rounded-2xl px-4 py-2.5 text-[14.5px] leading-relaxed ${m.role === 'user' ? 'bg-navy-800 text-white' : m.urgent ? 'border border-red-200 bg-red-50 text-red-900' : 'bg-white text-ink shadow-sm'}`}>
                  {m.content}
                  {m.urgent && <a href={telLink()} className="btn mt-3 w-full bg-red-600 text-white hover:bg-red-700"><PhoneIcon /> Call {site.phone}</a>}
                  {m.links && m.links.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-2">{m.links.map((l) => <a key={l.href} href={l.href} className="rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-700 hover:bg-teal-100">{l.label} →</a>)}</div>
                  )}
                </div>
              </div>
            ))}
            {busy && <div className="w-16 rounded-2xl bg-white px-4 py-3 shadow-sm"><span className="inline-block h-2 w-2 animate-pulse rounded-full bg-teal-400" /> <span className="inline-block h-2 w-2 animate-pulse rounded-full bg-teal-400 [animation-delay:150ms]" /></div>}
            {msgs.length <= 1 && (
              <div className="flex flex-wrap gap-2 pt-1">{QUICK[lang].map((q) => <button key={q} onClick={() => ask(q)} className="rounded-full border border-navy-100 bg-white px-3 py-1.5 text-xs font-medium text-navy-800 hover:border-teal-300">{q}</button>)}</div>
            )}
            {showLead && (
              <form onSubmit={submitLead} className="space-y-2 rounded-2xl bg-white p-4 shadow-sm">
                <p className="text-sm font-semibold text-navy-900">Request an appointment</p>
                <input name="name" required placeholder="Patient name" className="field !py-2" />
                <input name="mobile" required inputMode="tel" pattern="[+0-9 ]{10,15}" placeholder="Mobile number" className="field !py-2" />
                <input name="speciality" placeholder="Reason (e.g. cataract, eye check-up)" className="field !py-2" />
                <input name="preferred_date" type="date" className="field !py-2" />
                <label className="flex gap-2 text-xs text-slate-600"><input type="checkbox" name="consent" required className="mt-0.5 accent-teal-500" />I agree to be contacted about this request.</label>
                <button className="btn-teal w-full !py-2">Send request</button>
              </form>
            )}
            {leadDone && <p className="rounded-2xl bg-teal-50 px-4 py-3 text-sm text-teal-900">{leadDone}</p>}
            <div ref={endRef} />
          </div>

          <div className="border-t border-navy-100 p-3">
            <div className="mb-2 flex gap-2 text-xs">
              <a href={telLink()} className="inline-flex items-center gap-1 rounded-full bg-navy-50 px-3 py-1.5 font-semibold text-navy-800"><PhoneIcon className="h-3.5 w-3.5" /> Talk to reception</a>
              <a href={waLink('Hello, I was chatting with the website assistant and would like to speak to someone at Drashya Eye Hospital.')} target="_blank" rel="noopener" className="inline-flex items-center gap-1 rounded-full bg-[#e7f8ee] px-3 py-1.5 font-semibold text-[#128C7E]"><WhatsAppIcon className="h-3.5 w-3.5" /> WhatsApp</a>
              <button onClick={() => setShowLead(true)} className="rounded-full bg-teal-50 px-3 py-1.5 font-semibold text-teal-700">Book</button>
            </div>
            <form onSubmit={(e) => { e.preventDefault(); usedVoice.current = false; ask(input); }} className="flex items-center gap-2">
              {srSupported && (
                <button type="button" onClick={toggleMic} aria-label={listening ? 'Stop listening' : 'Speak your question'} className={`rounded-full p-3 ${listening ? 'animate-pulse bg-red-500 text-white' : 'bg-navy-50 text-navy-800'}`}><MicIcon /></button>
              )}
              <input value={input} onChange={(e) => setInput(e.target.value)} maxLength={500} placeholder={listening ? 'Listening…' : 'Type your question'} className="field !rounded-full !py-2.5" aria-label="Your question" />
              <button disabled={busy || !input.trim()} aria-label="Send" className="rounded-full bg-teal-500 p-3 text-white disabled:opacity-40"><SendIcon /></button>
            </form>
            <p className="mt-2 text-center text-[10.5px] text-slate-400">General information only — not medical advice. Please avoid sharing detailed medical records here.</p>
          </div>
        </div>
      )}
    </>
  );
}
