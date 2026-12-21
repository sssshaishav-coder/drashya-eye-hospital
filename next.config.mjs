/** @type {import('next').NextConfig} */
const securityHeaders = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), geolocation=(), microphone=(self)' },
  { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' },
];
export default {
  images: { formats: ['image/avif', 'image/webp'] },
  async redirects() {
    return [
      { source: '/eye-treatments/emergency-eye-care', destination: '/emergency-eye-care', permanent: true },
      { source: '/doctors/dr-taral-shah', destination: '/doctors', permanent: true },
      { source: '/our-doctors', destination: '/doctors', permanent: true },
      { source: '/patient-resources', destination: '/patient-education', permanent: true },
    ];
  },
  async headers() { return [{ source: '/(.*)', headers: securityHeaders }]; },
};
