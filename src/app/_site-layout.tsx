import type { Metadata } from 'next';
import localFont from 'next/font/local';
import './globals.css';
import { DemoNotice } from '@/components/DemoNotice';
import { SiteFooter } from '@/components/SiteFooter';
import { SiteHeader } from '@/components/SiteHeader';
import type { Locale } from '@/lib/locale';
import { SITE_NAME, isIndexable, siteUrl } from '@/lib/site';

// 사이트 글자만 담은 Pretendard Variable 서브셋(SIL OFL 1.1). 만드는 법: scripts/fonts/build-font-subset.mjs
const brandFont = localFont({
  src: './fonts/upfall-sans.woff2',
  weight: '45 930',
  display: 'swap',
  variable: '--font-brand',
});

export function siteMetadata(locale: Locale): Metadata {
  const name = locale === 'en' ? 'Upfall Demo Clinic (Fictional)' : SITE_NAME;
  return {
    metadataBase: new URL(siteUrl),
    title: { default: name, template: `%s | ${name}` },
    description: locale === 'en'
      ? 'Find nearby branches of Upfall Demo Clinic, a fictional clinic directory built for a hiring assignment.'
      : '기준 위치에서 가까운 업폴 데모클리닉 지점을 거리순으로 찾아 보는 채용 과제용 가상 기관 검색 사이트입니다.',
    robots: isIndexable ? { index: true, follow: true } : { index: false, follow: false },
  };
}

export function SiteLayout({ locale, children }: { locale: Locale; children: React.ReactNode }) {
  return (
    <html lang={locale} className={brandFont.variable}>
      <body>
        <a className="skip-link" href="#main">
          {locale === 'en' ? 'Skip to main content' : '본문으로 건너뛰기'}
        </a>
        <DemoNotice locale={locale} />
        <SiteHeader locale={locale} />
        <main id="main">{children}</main>
        <SiteFooter locale={locale} />
      </body>
    </html>
  );
}
