import Link from 'next/link';
import { SiteNav } from '@/components/SiteNav';
import { getPresets, SPECIALTIES } from '@/lib/clinics';
import { clinicPaths, type Locale } from '@/lib/locale';

const presetOptions = getPresets().map(({ id, label }) => ({ id, label }));

export function SiteHeader({ locale }: { locale: Locale }) {
  return (
    <header className="site-header">
      <div className="container site-header__inner">
        <Link className="site-header__brand" href={clinicPaths(locale).search}>
          <span className="site-header__mark" aria-hidden="true">
            <svg className="icon" viewBox="0 0 24 24" focusable="false">
              <path d="M19 10c0 5-7 10-7 10s-7-5-7-10a7 7 0 1 1 14 0Z" />
              <path d="M12 7v6m-3-3h6" />
            </svg>
          </span>
          {locale === 'en' ? 'Upfall Demo Clinic' : '업폴 데모클리닉'}
        </Link>
        <SiteNav locale={locale} presets={presetOptions} specialties={SPECIALTIES} />
      </div>
    </header>
  );
}
