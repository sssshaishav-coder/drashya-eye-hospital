import { specialities, groups } from '@/content/specialities';
import type { Speciality } from '@/content/types';
import { LinkCard } from './ui';

export function SpecialityIndex({ filter }: { filter?: (s: Speciality) => boolean }) {
  const list = filter ? specialities.filter(filter) : specialities;
  return (
    <div className="container-x mt-12 space-y-14">
      {groups.map((g) => {
        const items = list.filter((s) => s.group === g);
        if (!items.length) return null;
        return (
          <section key={g} aria-labelledby={`g-${g}`}>
            <h2 id={`g-${g}`} className="h-display text-2xl">{g}</h2>
            <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {items.map((s) => <LinkCard key={s.slug} href={`/eye-treatments/${s.slug}`} title={s.title} text={s.summary} tag={s.availability === 'unconfirmed' ? 'Availability being confirmed' : s.kind === 'disease' ? 'Condition' : s.kind === 'surgery' ? 'Surgery' : 'Service'} />)}
            </div>
          </section>
        );
      })}
    </div>
  );
}
