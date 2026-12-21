export type FAQ = { q: string; a: string };

/**
 * availability:
 *  - 'listed'      : listed by the hospital in the project brief; final details pending verification
 *  - 'unconfirmed' : educational page only; shown as "availability being confirmed" until admin confirms
 */
export type Availability = 'listed' | 'unconfirmed';

export type Speciality = {
  slug: string;
  title: string;
  group: 'Cataract' | 'Refractive' | 'Glaucoma' | 'Retina' | 'Cornea & Surface' | 'Paediatric & Squint' | 'Other Specialities' | 'General & Emergency';
  kind: 'disease' | 'treatment' | 'surgery' | 'service';
  availability: Availability;
  metaTitle: string;
  metaDescription: string;
  summary: string;
  sections: { heading: string; body?: string; bullets?: string[] }[];
  faqs: FAQ[];
  related: string[];
  cta: string;
  waMessage?: string;
  urgent?: string;
};

export type Symptom = {
  slug: string;
  title: string;
  metaTitle: string;
  metaDescription: string;
  intro: string;
  mayIndicate: string[];
  causes: string[];
  whenToConsult: string[];
  urgentSigns: string[];
  investigations: string[];
  treatments: string;
  faqs: FAQ[];
  related: string[];
};

export type Locality = {
  slug: string;
  name: string;
  metaTitle: string;
  metaDescription: string;
  distance: string;
  route: string[];
  landmarks: string;
  notes: string;
  focus: string[];
};

export const REVIEW_NOTE =
  'This page is general patient education reviewed against standard ophthalmology references. It is pending final clinical review by the treating ophthalmologist at Drashya Eye Hospital and is not a diagnosis.';
