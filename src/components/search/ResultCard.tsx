import Link from 'next/link';
import { formatHours, formatKm } from '@/lib/format';
import type { ResultDto } from '@/lib/search-url';

const CHECK_ICON = (
  <svg className="icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    <circle cx="12" cy="12" r="10" />
    <path d="m7.5 12.5 3 3 6-6.5" />
  </svg>
);

const MINUS_ICON = (
  <svg className="icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    <circle cx="12" cy="12" r="10" />
    <path d="M8 12h8" />
  </svg>
);

export function ResultCard({ result, rank }: { result: ResultDto; rank: number }) {
  const nameId = `result-${result.id}-name`;
  const saturday = result.openingHours.saturday;
  return (
    <li>
      <article className="card result" aria-labelledby={nameId} data-clinic-id={result.id}>
        <div className="result__top">
          <span className="result__rank" aria-hidden="true">
            {rank}
          </span>
          <div className="result__id">
            <h3 className="result__name" id={nameId}>
              {result.name}
            </h3>
            <span className="badge">{result.specialty}</span>
          </div>
          <p className="result__dist">
            <span className="result__km" data-testid="distance">
              {formatKm(result.distanceKm)}
            </span>
            <span className="result__from">기준점에서</span>
          </p>
        </div>
        <div className="result__body result__body--row">
          <dl className="specs specs--row">
            <div className="spec">
              <dt>평일</dt>
              <dd>{formatHours(result.openingHours.weekdays)}</dd>
            </div>
            <div className="spec">
              <dt>토요일</dt>
              <dd className={saturday ? 'spec__yes' : 'spec__no'}>
                {saturday ? CHECK_ICON : MINUS_ICON}
                <span>{saturday ? `${formatHours(saturday)} 운영` : '휴무'}</span>
              </dd>
            </div>
            <div className="spec">
              <dt>주차</dt>
              <dd className={result.parking ? 'spec__yes' : 'spec__no'}>
                {result.parking ? CHECK_ICON : MINUS_ICON}
                <span>{result.parking ? '가능' : '불가'}</span>
              </dd>
            </div>
          </dl>
          <Link className="result__link" href={`/clinics/${result.slug}`}>
            상세 보기<span className="sr-only"> {result.name}</span>
            <svg className="icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </Link>
        </div>
      </article>
    </li>
  );
}
