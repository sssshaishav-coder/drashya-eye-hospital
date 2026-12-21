'use client';
/** Browser-side helpers: lead source attribution + event tracking (GA4 + first-party). */

declare global { interface Window { gtag?: (...a: unknown[]) => void } }

export type Attribution = { source: string; landing: string; referrer: string; utm?: Record<string, string> };

export function classifySource(ref: string, params: URLSearchParams): string {
  const utm = (params.get('utm_source') || '').toLowerCase();
  if (utm === 'gbp' || utm === 'google_maps' || utm === 'maps') return 'google_maps';
  if (utm.includes('instagram') || /instagram\.com/.test(ref)) return 'instagram';
  if (utm.includes('facebook') || /facebook\.com|fb\.me/.test(ref)) return 'facebook';
  if (utm.includes('whatsapp') || /wa\.me|whatsapp/.test(ref)) return 'whatsapp';
  if (params.get('gclid')) return 'google_ads';
  if (/google\./.test(ref)) return 'google_organic';
  if (/bing\.|duckduckgo|yahoo/.test(ref)) return 'other_search';
  if (/chatgpt|perplexity|claude\.ai|gemini/.test(ref)) return 'ai_search';
  if (!ref) return 'direct';
  return 'other';
}

export function captureAttribution() {
  try {
    if (sessionStorage.getItem('drashya_attr')) return;
    const params = new URLSearchParams(location.search);
    const ref = document.referrer && !document.referrer.includes(location.host) ? document.referrer : '';
    const utm: Record<string, string> = {};
    params.forEach((v, k) => { if (k.startsWith('utm_')) utm[k] = v; });
    const a: Attribution = { source: classifySource(ref, params), landing: location.pathname, referrer: ref, utm };
    sessionStorage.setItem('drashya_attr', JSON.stringify(a));
  } catch { /* storage unavailable */ }
}

export function getAttribution(): Attribution {
  try { return JSON.parse(sessionStorage.getItem('drashya_attr') || 'null') || { source: 'direct', landing: '/', referrer: '' }; }
  catch { return { source: 'direct', landing: '/', referrer: '' }; }
}

export function track(event: string, data: Record<string, string> = {}) {
  try {
    window.gtag?.('event', event, data);
    const body = JSON.stringify({ event, path: data.path || location.pathname, source: getAttribution().source, data });
    navigator.sendBeacon?.('/api/events', new Blob([body], { type: 'application/json' }));
  } catch { /* ignore */ }
}
