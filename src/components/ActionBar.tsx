'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect } from 'react';
import { site, telLink, waLink } from '@/lib/site';
import { PhoneIcon, WhatsAppIcon, CalendarIcon, ChatIcon } from './Icons';
import { track, captureAttribution } from '@/lib/client';

/** Persistent mobile action bar + desktop floating WhatsApp. `waMap` maps pathname → prefilled message. */
export function ActionBar({ waMap }: { waMap: Record<string, string> }) {
  const path = usePathname();
  useEffect(() => { captureAttribution(); }, []);
  // Open WhatsApp chats directly: the app on phones (wa.me), WhatsApp Web on desktop — no "Continue to chat" page.
  useEffect(() => {
    const mobile = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement | null)?.closest?.('a[href^="https://wa.me/"]') as HTMLAnchorElement | null;
      if (!a) return;
      if (!a.dataset.tracked) track('whatsapp_click', { path: location.pathname });
      const u = new URL(a.href);
      const phone = u.pathname.replace(/\D/g, '');
      const text = u.searchParams.get('text') || '';
      e.preventDefault();
      if (mobile) {
        // Try the app directly; if it isn't installed, fall back to wa.me after a moment.
        const fallback = setTimeout(() => { if (document.visibilityState === 'visible') location.href = a.href; }, 1500);
        document.addEventListener('visibilitychange', () => clearTimeout(fallback), { once: true });
        location.href = `whatsapp://send?phone=${phone}&text=${encodeURIComponent(text)}`;
      }
      else window.open(`https://web.whatsapp.com/send?phone=${phone}&text=${encodeURIComponent(text)}`, '_blank', 'noopener');
    };
    document.addEventListener('click', onClick, true);
    return () => document.removeEventListener('click', onClick, true);
  }, []);
  const msg = waMap[path] || `Hello, I would like to enquire about an appointment at ${site.name}.`;
  const wa = waLink(msg);

  return (
    <>
      <nav aria-label="Quick actions" className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-4 border-t border-navy-100 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden">
        <a href={telLink()} onClick={() => track('call_click', { path })} className="flex flex-col items-center gap-1 py-2.5 text-[11px] font-semibold text-navy-900">
          <PhoneIcon /> Call
        </a>
        <a href={wa} data-tracked="1" target="_blank" rel="noopener" onClick={() => track('whatsapp_click', { path })} className="flex flex-col items-center gap-1 py-2.5 text-[11px] font-semibold text-[#128C7E]">
          <WhatsAppIcon /> WhatsApp
        </a>
        <Link href={`/book-appointment?from=${encodeURIComponent(path)}`} onClick={() => track('book_click', { path })} className="flex flex-col items-center gap-1 bg-navy-800 py-2.5 text-[11px] font-semibold text-white">
          <CalendarIcon /> Book
        </Link>
        <button onClick={() => { window.dispatchEvent(new Event('open-assistant')); track('assistant_open', { path }); }} className="flex flex-col items-center gap-1 py-2.5 text-[11px] font-semibold text-teal-700">
          <ChatIcon /> Ask AI
        </button>
      </nav>
      <a href={wa} data-tracked="1" target="_blank" rel="noopener" onClick={() => track('whatsapp_click', { path })} aria-label="WhatsApp the hospital"
        className="fixed bottom-6 right-24 z-40 hidden h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg transition-transform hover:scale-105 lg:flex">
        <WhatsAppIcon className="h-7 w-7" />
      </a>
    </>
  );
}
