import Link from 'next/link';
import { clinicPaths, type Locale } from '@/lib/locale';

export function NotFoundPage({ locale }: { locale: Locale }) {
  const en = locale === 'en';
  const paths = clinicPaths(locale);
  return (
    <div className="container page">
      <div className="not-found">
        <p className="page-kicker">{en ? 'Clinic directory' : '진료 안내 색인'}</p>
        <h1>{en ? 'Page not found' : '페이지를 찾을 수 없습니다'}</h1>
        <p>{en
          ? 'This page may have moved or no longer exists. You can search for a fictional clinic or browse all branches.'
          : '주소가 바뀌었거나 없는 페이지입니다. 가상 기관 지점은 검색이나 전체 지점 목록에서 찾을 수 있습니다.'}</p>
        <p className="not-found__actions">
          <Link className="btn btn--primary" href={paths.search}>
            {en ? 'Search clinics' : '지점 검색으로'}
          </Link>
          <Link className="btn btn--secondary" href={paths.directory}>
            {en ? 'Browse all clinics' : '전체 지점 보기'}
          </Link>
        </p>
      </div>
    </div>
  );
}
