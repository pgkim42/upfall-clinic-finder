import type { Clinic } from '@/lib/clinics';
import { clinicCopy, clinicText, specialtyText } from '@/lib/clinic-copy';
import { parkingLabel } from '@/lib/format';
import type { Locale } from '@/lib/locale';
import { sourceText } from '@/lib/site';

export function ClinicFacts({ clinic, locale }: { clinic: Clinic; locale: Locale }) {
  const copy = clinicCopy[locale];
  const text = clinicText(locale, clinic);
  const parking = locale === 'ko' ? parkingLabel(clinic.parking) : clinic.parking ? copy.available : copy.unavailable;
  return (
    <section className="section" aria-labelledby="facts-h">
      <h2 id="facts-h">{copy.facts}</h2>
      <dl className="clinic-facts" data-testid="clinic-facts">
        <div>
          <dt>{copy.address}</dt>
          <dd>{text.address.display}</dd>
        </div>
        <div>
          <dt>{copy.specialty}</dt>
          <dd>{specialtyText(locale, clinic.specialty)}</dd>
        </div>
        <div>
          <dt>{copy.parking}</dt>
          <dd className={clinic.parking ? 'spec__yes' : 'spec__no'}>{parking}</dd>
        </div>
        <div>
          <dt>{copy.source}</dt>
          <dd>
            {sourceText(locale, clinic.source)}, {copy.updated} {clinic.updatedAt}
          </dd>
        </div>
      </dl>
    </section>
  );
}
