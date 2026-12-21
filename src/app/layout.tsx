import type { Metadata, Viewport } from 'next';
import Script from 'next/script';
import './globals.css';
import { site } from '@/lib/site';

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: 'Drashya Eye Hospital – Eye Hospital in Vadodara | VIP Road, Karelibaug', template: '%s | Drashya Eye Hospital' },
  description: 'Drashya Eye Hospital, VIP Road, Karelibaug, Vadodara: comprehensive eye care, cataract surgery, LASIK, glaucoma, retina and children’s eye care. 24×7 emergency eye care.',
  verification: {
    google: process.env.NEXT_PUBLIC_GSC_VERIFICATION || undefined,
    other: process.env.NEXT_PUBLIC_BING_VERIFICATION ? { 'msvalidate.01': process.env.NEXT_PUBLIC_BING_VERIFICATION } : undefined,
  },
  icons: { icon: '/favicon.svg' },
};
export const viewport: Viewport = { themeColor: '#0f2350', width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const ga = process.env.NEXT_PUBLIC_GA4_ID;
  return (
    <html lang="en-IN">
      <body>
        {children}
        {ga && (
          <>
            <Script src={`https://www.googletagmanager.com/gtag/js?id=${ga}`} strategy="afterInteractive" />
            <Script id="ga4" strategy="afterInteractive">{`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}window.gtag=gtag;gtag('js',new Date());gtag('config','${ga}',{anonymize_ip:true});`}</Script>
          </>
        )}
      </body>
    </html>
  );
}
