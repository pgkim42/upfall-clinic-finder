import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = { title: '페이지를 찾을 수 없습니다' };

export default function NotFound() {
  return (
    <div className="container page">
      <div className="not-found">
        <p className="page-kicker">진료 안내 색인</p>
        <h1>페이지를 찾을 수 없습니다</h1>
        <p>주소가 바뀌었거나 없는 페이지입니다. 가상 기관 지점은 검색이나 전체 지점 목록에서 찾을 수 있습니다.</p>
        <p className="not-found__actions">
          <Link className="btn btn--primary" href="/">
            지점 검색으로
          </Link>
          <Link className="btn btn--secondary" href="/clinics">
            전체 지점 보기
          </Link>
        </p>
      </div>
    </div>
  );
}
