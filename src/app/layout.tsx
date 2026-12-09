import type { Metadata } from 'next';
import localFont from 'next/font/local';
import './globals.css';
import { DemoNotice } from '@/components/DemoNotice';
import { SiteFooter } from '@/components/SiteFooter';
import { SiteHeader } from '@/components/SiteHeader';
import { SITE_NAME, isIndexable, siteUrl } from '@/lib/site';

// 사이트 글자만 담은 Pretendard Variable 서브셋(SIL OFL 1.1). 만드는 법: scripts/fonts/build-font-subset.mjs
const brandFont = localFont({
  src: './fonts/upfall-sans.woff2',
  weight: '45 930',
  display: 'swap',
  variable: '--font-brand',
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: SITE_NAME, template: `%s | ${SITE_NAME}` },
  description:
    '기준 위치에서 가까운 업폴 데모클리닉 지점을 거리순으로 찾아 보는 채용 과제용 가상 기관 검색 사이트입니다.',
  robots: isIndexable ? { index: true, follow: true } : { index: false, follow: false },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko" className={brandFont.variable}>
      <body>
        <a className="skip-link" href="#main">
          본문으로 건너뛰기
        </a>
        <DemoNotice />
        <SiteHeader />
        <main id="main">{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
