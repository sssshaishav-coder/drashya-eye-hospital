/**
 * SINGLE SOURCE OF TRUTH for hospital facts.
 * Every value marked `verified: false` is shown on the site with a
 * "pending verification" treatment where relevant, and must be confirmed
 * by the hospital before launch. Values can be overridden from the admin
 * dashboard (table `site_settings`), which takes precedence at runtime.
 */
export const site = {
  name: 'Drashya Eye Hospital',
  tagline: 'Comprehensive Eye Care',
  url: process.env.NEXT_PUBLIC_SITE_URL || 'https://besteyehospitalvadodara.com',
  legacyUrl: 'https://drashyaeyehospital.com',

  address: {
    line1: '7-A, Wagheshwari Society, 1st Floor',
    line2: 'Beside SBI, VIP Road, Karelibaug',
    city: 'Vadodara',
    state: 'Gujarat',
    country: 'IN',
    postalCode: '390018', // VERIFY — Karelibaug PIN
    full: '7-A, Wagheshwari Society, 1st Floor, Beside SBI, VIP Road, Karelibaug, Vadodara, Gujarat',
    geo: { lat: 22.3245, lng: 73.2075 }, // VERIFY — approximate, replace with GBP pin
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Drashya+Eye+Hospital+VIP+Road+Karelibaug+Vadodara',
    reviewUrl: process.env.NEXT_PUBLIC_GOOGLE_REVIEW_URL || '', // from GBP "Ask for reviews"
  },

  // Confirmed by hospital (20 Dec 2026). Primary is used for call + WhatsApp buttons.
  phone: process.env.NEXT_PUBLIC_HOSPITAL_PHONE || '+91 90994 88860',
  phoneAlt: process.env.NEXT_PUBLIC_HOSPITAL_PHONE_ALT || '+91 98794 58860',
  whatsapp: process.env.NEXT_PUBLIC_HOSPITAL_WHATSAPP || '919099488860', // digits incl. country code
  email: process.env.NEXT_PUBLIC_HOSPITAL_EMAIL || '',

  hours: {
    verified: true,
    opd: 'Monday – Saturday · 10:00 am – 2:00 pm and 5:30 pm – 8:30 pm',
    opdSlots: [{ opens: '10:00', closes: '14:00' }, { opens: '17:30', closes: '20:30' }],
    opdDays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
    emergency: '24×7 emergency eye care available',
  },

  social: {
    instagram: process.env.NEXT_PUBLIC_INSTAGRAM_URL || '',
    facebook: process.env.NEXT_PUBLIC_FACEBOOK_URL || '',
  },

  cashless: {
    vmc: { verified: true, note: 'V.M.C. approved hospital — cashless facility for eligible Vadodara Municipal Corporation employees (as displayed on hospital signage).' },
  },
} as const;

export type Doctor = {
  slug: string;
  name: string;
  qualifications: string;
  verified: boolean;
  role: string;
  photo?: string;
  bio: string[];
  interests: string[];
};

export const doctors: Doctor[] = [
  {
    slug: 'dr-kuntal-shah',
    name: 'Dr. Kuntal Shah',
    qualifications: 'MBBS, D.O., DNB',
    verified: true,
    role: 'Lead Ophthalmologist',
    photo: '/images/dr-kuntal-shah-formal.webp', // VERIFY the person in the supplied photos
    bio: [
      'Dr. Kuntal Shah leads clinical care at Drashya Eye Hospital, Karelibaug, Vadodara.',
      'Detailed professional biography, training history and areas of special interest to be added after verification by the doctor.',
    ],
    interests: ['Comprehensive eye examination', 'Cataract care', 'Diabetic eye screening'],
  },
  {
    slug: 'dr-taral-shah',
    name: 'Dr. Taral Shah',
    qualifications: 'Qualifications pending verification',
    verified: false,
    role: 'Consultant',
    bio: ['Profile, qualifications and photograph to be added after verification.'],
    interests: [],
  },
];

export const waLink = (message: string) =>
  site.whatsapp ? `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(message)}` : '';

export const telLink = (n: string = site.phone) => (n ? `tel:${n.replace(/\s/g, '')}` : '');
