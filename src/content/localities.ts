import type { Locality } from './types';

/**
 * Distances are approximate road distances to VIP Road, Karelibaug, and
 * routes are general guidance only. The hospital team should review each
 * entry (admin → Locations) and add genuinely local details: nearest bus
 * stop, parking advice, auto fare, partner clinics, camps held in the area.
 * The page shows a live Google Maps directions link for exact routing.
 */
export const localities: Locality[] = [
  {
    slug: 'karelibaug', name: 'Karelibaug',
    metaTitle: 'Eye Hospital in Karelibaug, Vadodara – Drashya Eye Hospital, VIP Road',
    metaDescription: 'Drashya Eye Hospital is located on VIP Road, Karelibaug, beside SBI. Eye check-ups, cataract, retina and glaucoma care close to home.',
    distance: 'Located in Karelibaug',
    route: ['The hospital is on VIP Road, beside the SBI branch, on the 1st floor of the building with Endospine Clinic on the ground floor.', 'Two-wheeler parking is available in the building forecourt.'],
    landmarks: 'Beside SBI, VIP Road, Karelibaug.',
    notes: 'For Karelibaug residents, routine eye check-ups, follow-ups after surgery and diabetic retina screening can be scheduled without long travel.',
    focus: ['routine-eye-examination', 'diabetic-retinopathy', 'cataract', 'childrens-eye-checkup'],
  },
  {
    slug: 'vip-road', name: 'VIP Road',
    metaTitle: 'Eye Doctor near VIP Road, Vadodara – Drashya Eye Hospital',
    metaDescription: 'Looking for an eye doctor near VIP Road, Vadodara? Drashya Eye Hospital is on VIP Road, Karelibaug, beside SBI. Book or WhatsApp the team.',
    distance: 'On VIP Road',
    route: ['Travelling along VIP Road, the hospital is on the 1st floor of the building beside SBI in the Karelibaug stretch.', 'Use the Google Maps button below for the exact pin.'],
    landmarks: 'Beside SBI.',
    notes: 'Easy access for patients living or working along the VIP Road corridor, including the evening OPD from 5:30 pm to 8:30 pm, Monday to Saturday.',
    focus: ['routine-eye-examination', 'computer-vision-syndrome', 'cataract-surgery'],
  },
  {
    slug: 'new-sama', name: 'New Sama',
    metaTitle: 'Eye Hospital near New Sama, Vadodara | Drashya Eye Hospital',
    metaDescription: 'Patients from New Sama can reach Drashya Eye Hospital on VIP Road, Karelibaug, for eye check-ups, cataract and diabetic retina care.',
    distance: 'Approx. 3–5 km',
    route: ['Head towards Karelibaug and join VIP Road; the hospital is beside SBI.', 'Travel time varies with traffic — check live directions before leaving.'],
    landmarks: 'Hospital beside SBI on VIP Road.',
    notes: 'Families from New Sama often combine a child’s school vision check with a parent’s routine eye examination in a single visit — ask reception to schedule together.',
    focus: ['childrens-eye-checkup', 'myopia', 'routine-eye-examination'],
  },
  {
    slug: 'fatehgunj', name: 'Fatehgunj',
    metaTitle: 'Eye Specialist for Fatehgunj Residents | Drashya Eye Hospital, Vadodara',
    metaDescription: 'From Fatehgunj to Drashya Eye Hospital on VIP Road, Karelibaug: route guidance, services and appointment options.',
    distance: 'Approx. 4–6 km',
    route: ['Travel east towards Karelibaug and continue onto VIP Road.', 'Use live directions for the fastest route at your time of travel.'],
    landmarks: 'Hospital beside SBI on VIP Road.',
    notes: 'Students and working professionals from the Fatehgunj area frequently consult for screen-related eye strain, spectacle power and LASIK eligibility.',
    focus: ['computer-vision-syndrome', 'lasik', 'refractive-errors'],
  },
  {
    slug: 'alkapuri', name: 'Alkapuri',
    metaTitle: 'Eye Hospital for Alkapuri Patients | Drashya Eye Hospital Vadodara',
    metaDescription: 'Patients from Alkapuri can consult Drashya Eye Hospital, VIP Road, for cataract, glaucoma, retina and refractive care. Book or WhatsApp.',
    distance: 'Approx. 6–8 km',
    route: ['Cross the city centre towards Karelibaug and continue onto VIP Road.', 'Allow extra time at peak hours; check live directions.'],
    landmarks: 'Hospital beside SBI on VIP Road.',
    notes: 'If you are travelling from Alkapuri for a dilated eye examination, consider coming with someone who can drive you back, as near vision stays blurred for a few hours.',
    focus: ['cataract', 'glaucoma', 'retina-diseases'],
  },
  {
    slug: 'akota', name: 'Akota',
    metaTitle: 'Eye Doctor for Akota Residents | Drashya Eye Hospital, VIP Road Vadodara',
    metaDescription: 'Akota to Drashya Eye Hospital: directions, what to bring and services available for eye check-ups and surgery planning.',
    distance: 'Approx. 8–10 km',
    route: ['Travel north-east through the city towards Karelibaug, then onto VIP Road.', 'Check live directions for current traffic.'],
    landmarks: 'Hospital beside SBI on VIP Road.',
    notes: 'For a longer trip, send your previous reports on WhatsApp beforehand so the team can advise what to bring and how long the visit may take.',
    focus: ['cataract-surgery', 'premium-intraocular-lenses', 'routine-eye-examination'],
  },
  {
    slug: 'gotri', name: 'Gotri',
    metaTitle: 'Eye Care for Gotri, Vadodara Patients | Drashya Eye Hospital',
    metaDescription: 'Patients from Gotri can book eye examinations, diabetic retina checks and cataract evaluation at Drashya Eye Hospital, VIP Road.',
    distance: 'Approx. 9–11 km',
    route: ['Travel east across the city to Karelibaug and onto VIP Road.', 'Use live directions; travel time varies widely by time of day.'],
    landmarks: 'Hospital beside SBI on VIP Road.',
    notes: 'Ask about scheduling the first available slot of the day to reduce waiting after a longer journey.',
    focus: ['diabetic-retinopathy', 'glaucoma-diagnosis', 'cataract'],
  },
  {
    slug: 'manjalpur', name: 'Manjalpur',
    metaTitle: 'Eye Hospital for Manjalpur Residents | Drashya Eye Hospital Vadodara',
    metaDescription: 'Manjalpur to Drashya Eye Hospital on VIP Road, Karelibaug: route guidance and eye care services for the whole family.',
    distance: 'Approx. 9–12 km',
    route: ['Travel north through the city towards Karelibaug, then onto VIP Road.', 'Check live directions before leaving.'],
    landmarks: 'Hospital beside SBI on VIP Road.',
    notes: 'Senior citizens travelling from Manjalpur may prefer a companion for visits that involve dilating drops or surgery.',
    focus: ['cataract', 'routine-eye-examination', 'glaucoma'],
  },
  {
    slug: 'waghodia-road', name: 'Waghodia Road',
    metaTitle: 'Eye Doctor near Waghodia Road, Vadodara | Drashya Eye Hospital',
    metaDescription: 'Patients from Waghodia Road can reach Drashya Eye Hospital, VIP Road, Karelibaug for eye check-ups, cataract and retina care.',
    distance: 'Approx. 5–7 km',
    route: ['Head north towards Karelibaug and join VIP Road.', 'Check live directions for traffic conditions.'],
    landmarks: 'Hospital beside SBI on VIP Road.',
    notes: 'Industrial and workshop workers with eye injuries should rinse the eye with clean water first and then seek urgent care — see Emergency Eye Care.',
    focus: ['eye-trauma', 'routine-eye-examination', 'cataract'],
  },
  {
    slug: 'harni', name: 'Harni',
    metaTitle: 'Eye Hospital near Harni, Vadodara | Drashya Eye Hospital, VIP Road',
    metaDescription: 'Drashya Eye Hospital on VIP Road is a short drive from Harni. Eye check-ups, children’s eye care, cataract and diabetic retina screening.',
    distance: 'Approx. 3–5 km',
    route: ['Travel along VIP Road towards Karelibaug; the hospital is beside SBI.', 'Use live directions for the exact pin.'],
    landmarks: 'Hospital beside SBI on VIP Road.',
    notes: 'Harni residents can reach the hospital directly via VIP Road, which makes follow-up visits after cataract surgery convenient.',
    focus: ['cataract-surgery', 'childrens-eye-checkup', 'diabetic-retinopathy'],
  },
  {
    slug: 'ajwa-road', name: 'Ajwa Road',
    metaTitle: 'Eye Specialist for Ajwa Road Residents | Drashya Eye Hospital Vadodara',
    metaDescription: 'From Ajwa Road to Drashya Eye Hospital, VIP Road, Karelibaug: directions and eye care services. Book online or WhatsApp.',
    distance: 'Approx. 3–5 km',
    route: ['Travel west towards Karelibaug and onto VIP Road.', 'Check live directions for the fastest route.'],
    landmarks: 'Hospital beside SBI on VIP Road.',
    notes: 'Residents along Ajwa Road can use the WhatsApp button to check appointment availability before travelling.',
    focus: ['routine-eye-examination', 'diabetic-retinopathy', 'cataract'],
  },
];

export const localityBySlug = (slug: string) => localities.find((l) => l.slug === slug);
