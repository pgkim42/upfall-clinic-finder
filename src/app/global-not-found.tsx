import { NotFoundPage } from '@/components/NotFoundPage';
import { SiteLayout, siteMetadata } from './_site-layout';

export const metadata = { ...siteMetadata('ko'), title: '페이지를 찾을 수 없습니다' };

export default function GlobalNotFound() {
  return (
    <SiteLayout locale="ko">
      <NotFoundPage locale="ko" />
    </SiteLayout>
  );
}
