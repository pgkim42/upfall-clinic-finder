import { getNotice } from '@/lib/clinics';
import type { Locale } from '@/lib/locale';

export function DemoNotice({ locale }: { locale: Locale }) {
  return (
    <div className="demo-notice" role="note" aria-label={locale === 'en' ? 'Fictional clinic notice' : '가상 기관 안내'}>
      <div className="container demo-notice__inner">
        <svg className="icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
          <circle cx="12" cy="12" r="10" />
          <path d="M12 11v6M12 7.5v.01" />
        </svg>
        <p>{locale === 'en'
          ? 'Fictional clinics, addresses and hours. Do not use for real medical care.'
          : getNotice()}</p>
      </div>
    </div>
  );
}
