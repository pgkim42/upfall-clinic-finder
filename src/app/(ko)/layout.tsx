import { SiteLayout, siteMetadata } from '../_site-layout';

export const metadata = siteMetadata('ko');

export default function KoreanLayout({ children }: { children: React.ReactNode }) {
  return <SiteLayout locale="ko">{children}</SiteLayout>;
}
