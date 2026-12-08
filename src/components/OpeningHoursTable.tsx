import type { Clinic } from '@/lib/clinics';
import { formatHours } from '@/lib/format';

export function OpeningHoursTable({ hours }: { hours: Clinic['openingHours'] }) {
  return (
    <section className="card section section--panel" aria-label="운영시간">
      <table className="hours-table" data-testid="opening-hours">
        <caption>운영시간</caption>
        <tbody>
          <tr>
            <th scope="row">평일 (월요일부터 금요일)</th>
            <td>{formatHours(hours.weekdays)}</td>
          </tr>
          <tr>
            <th scope="row">토요일</th>
            <td>{formatHours(hours.saturday)}</td>
          </tr>
          <tr>
            <th scope="row">일요일</th>
            <td>{formatHours(hours.sunday)}</td>
          </tr>
        </tbody>
      </table>
    </section>
  );
}
