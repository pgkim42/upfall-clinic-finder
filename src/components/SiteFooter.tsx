import { getClinics } from '@/lib/clinics';
import { DATA_SOURCE, isIndexable } from '@/lib/site';

const latestUpdatedAt = getClinics()
  .map((clinic) => clinic.updatedAt)
  .reduce((max, value) => (value > max ? value : max));

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="container">
        <p>
          이 사이트는 채용 과제용 가상 기관 안내입니다. 데이터 출처: {DATA_SOURCE}, 갱신일{' '}
          {latestUpdatedAt}.
        </p>
        {isIndexable ? null : <p>검색엔진 노출을 막아 둔 데모입니다(noindex).</p>}
      </div>
    </footer>
  );
}
