import { clinicCopy, hoursText } from '@/lib/clinic-copy';
import type { Clinic } from '@/lib/clinics';
import type { Locale } from '@/lib/locale';

export function OpeningHoursTable({ hours, locale }: { hours: Clinic['openingHours']; locale: Locale }) {
  const copy = clinicCopy[locale];
  return (
    <section className="section" aria-label={copy.hours}>
      <table className="hours-table" data-testid="opening-hours">
        <caption>{copy.hours}</caption>
        <tbody>
          <tr>
            <th scope="row">{copy.weekdaysFull}</th>
            <td>{hoursText(locale, hours.weekdays)}</td>
          </tr>
          <tr>
            <th scope="row">{copy.saturday}</th>
            <td>{hoursText(locale, hours.saturday)}</td>
          </tr>
          <tr>
            <th scope="row">{copy.sunday}</th>
            <td>{hoursText(locale, hours.sunday)}</td>
          </tr>
        </tbody>
      </table>
    </section>
  );
}
