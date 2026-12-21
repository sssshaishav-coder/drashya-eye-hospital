'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { site, telLink } from '@/lib/site';
import { MenuIcon, CloseIcon, PhoneIcon, AlertIcon } from './Icons';

const nav = [
  { href: '/eye-treatments', label: 'Treatments' },
  { href: '/symptoms', label: 'Symptoms' },
  { href: '/doctors', label: 'Dr. Kuntal Shah' },
  { href: '/technology', label: 'Technology' },
  { href: '/insurance', label: 'Insurance' },
  { href: '/patient-education', label: 'Learn' },
  { href: '/blog', label: 'Blog' },
  { href: '/contact', label: 'Contact' },
];

export function Header() {
  const [open, setOpen] = useState(false);
  const path = usePathname();
  useEffect(() => { setOpen(false); }, [path]);

  return (
    <header className="sticky top-0 z-40 border-b border-navy-100/60 bg-white/90 backdrop-blur">
      <div className="bg-navy-900 text-white">
        <div className="container-x flex items-center justify-between gap-3 py-1.5 text-xs">
          <Link href="/emergency-eye-care" className="inline-flex items-center gap-1.5 font-medium text-teal-100 hover:text-white">
            <AlertIcon className="h-3.5 w-3.5" /> 24×7 Emergency Eye Care
          </Link>
          <a href={telLink()} className="inline-flex items-center gap-1.5 font-semibold hover:text-teal-100">
            <PhoneIcon className="h-3.5 w-3.5" /> {site.phone}
          </a>
        </div>
      </div>
      <div className="container-x flex h-16 items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2.5" aria-label={`${site.name} home`}>
          <span className="iris inline-block h-9 w-9 rounded-full ring-2 ring-navy-100" aria-hidden />
          <span className="leading-tight">
            <span className="block font-display text-lg font-semibold text-navy-900">Drashya</span>
            <span className="block text-[10px] font-semibold uppercase tracking-[0.2em] text-teal-600">Eye Hospital</span>
          </span>
        </Link>
        <nav className="hidden items-center gap-1 lg:flex" aria-label="Main">
          {nav.map((n) => (
            <Link key={n.href} href={n.href} className={`whitespace-nowrap rounded-full px-2.5 py-2 text-[13px] font-medium transition-colors xl:px-3 xl:text-sm ${path.startsWith(n.href) ? 'bg-navy-50 text-navy-900' : 'text-slate-600 hover:text-navy-900'}`}>
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <Link href="/book-appointment" className="btn-primary hidden sm:inline-flex">Book Appointment</Link>
          <button className="rounded-full p-2.5 text-navy-900 lg:hidden" onClick={() => setOpen(!open)} aria-expanded={open} aria-label="Toggle menu">
            {open ? <CloseIcon className="h-6 w-6" /> : <MenuIcon className="h-6 w-6" />}
          </button>
        </div>
      </div>
      {open && (
        <nav className="border-t border-navy-100 bg-white lg:hidden" aria-label="Mobile">
          <div className="container-x grid gap-1 py-4">
            {[...nav, { href: '/refer-a-patient', label: 'Refer a Patient (Doctors)' }, { href: '/locations', label: 'Areas We Serve' }, { href: '/faq', label: 'FAQs' }].map((n) => (
              <Link key={n.href} href={n.href} className="rounded-xl px-3 py-3 text-base font-medium text-navy-900 hover:bg-navy-50">{n.label}</Link>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}
