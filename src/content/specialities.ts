import type { Speciality } from './types';
import { specialitiesA } from './specialities-a';
import { specialitiesB } from './specialities-b';

export const specialities: Speciality[] = [...specialitiesA, ...specialitiesB];

export const specialityBySlug = (slug: string) => specialities.find((s) => s.slug === slug);
export const groups = [...new Set(specialities.map((s) => s.group))];
