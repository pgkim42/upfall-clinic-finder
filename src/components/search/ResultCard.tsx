import Link from 'next/link';
import { clinicCopy, clinicText, hoursText, saturdayHoursText, specialtyText } from '@/lib/clinic-copy';
import { formatKm } from '@/lib/format';
import { clinicPaths, type Locale } from '@/lib/locale';
import type { ResultDto } from '@/lib/search-url';
import { searchCopy } from './search-copy';

export function ResultCard({ result, rank, locale }: { result: ResultDto; rank: number; locale: Locale }) {
  const copy = searchCopy[locale];
  const labels = clinicCopy[locale];
  const { name } = clinicText(locale, result);
  const nameId = `result-${result.id}-name`;
  const saturday = result.openingHours.saturday;
  return (
    <li>
      <article className="result" aria-labelledby={nameId} data-clinic-id={result.id}>
        <div className="result__top">
          <span className="result__rank" aria-hidden="true">
            {rank}
          </span>
          <div className="result__id">
            <h3 className="result__name" id={nameId}>
              {name}
            </h3>
            <span className="badge">{specialtyText(locale, result.specialty)}</span>
          </div>
          <p className="result__dist">
            <span className="result__km" data-testid="distance">
              {formatKm(result.distanceKm)}
            </span>
            <span className="result__from">{copy.fromOrigin}</span>
          </p>
        </div>
        <div className="result__body result__body--row">
          <dl className="specs specs--row">
            <div className="spec">
              <dt>{labels.weekdays}</dt>
              <dd>{hoursText(locale, result.openingHours.weekdays)}</dd>
            </div>
            <div className="spec">
              <dt>{labels.saturday}</dt>
              <dd className={saturday ? 'spec__yes' : 'spec__no'}>
                {saturdayHoursText(locale, saturday)}
              </dd>
            </div>
            <div className="spec">
              <dt>{labels.parking}</dt>
              <dd className={result.parking ? 'spec__yes' : 'spec__no'}>
                {result.parking ? labels.available : labels.unavailable}
              </dd>
            </div>
          </dl>
          <Link className="result__link" href={clinicPaths(locale).detail(result.slug)}>
            {labels.detail}<span className="sr-only"> {name}</span>
            <svg className="icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </Link>
        </div>
      </article>
    </li>
  );
}
