import { getClinics } from '@/lib/clinics';
import type { Locale } from '@/lib/locale';
import { isIndexable, sourceText } from '@/lib/site';

const latestUpdatedAt = getClinics()
  .map((clinic) => clinic.updatedAt)
  .reduce((max, value) => (value > max ? value : max));

export function SiteFooter({ locale }: { locale: Locale }) {
  return (
    <footer className="site-footer">
      <div className="container">
        <p>{locale === 'en'
          ? `This fictional clinic directory was built for a hiring assignment. Source: ${sourceText(locale)}. Last updated: ${latestUpdatedAt}.`
          : `이 사이트는 채용 과제용 가상 기관 안내입니다. 데이터 출처: ${sourceText(locale)}, 갱신일 ${latestUpdatedAt}.`}</p>
        {isIndexable ? null : <p>{locale === 'en' ? 'The noindex directive tells search engines not to index this demo.' : '검색엔진 노출을 막아 둔 데모입니다.'}</p>}
      </div>
    </footer>
  );
}
