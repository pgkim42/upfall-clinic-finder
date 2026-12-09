'use client';

import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import { Suspense } from 'react';
import type { Specialty } from '@/lib/clinics';
import { clinicPaths, type Locale } from '@/lib/locale';
import { translatedSearchHref } from '@/lib/search-language-link';
import type { PresetOption } from '@/lib/search-url';

type Props = {
  locale: Locale;
  presets: readonly PresetOption[];
  specialties: readonly Specialty[];
};

function LocaleLink({ locale, href }: { locale: Locale; href: string }) {
  return <Link href={href} hrefLang={locale} lang={locale}>{locale === 'en' ? 'English' : '한국어'}</Link>;
}

function SearchLocaleLink({ locale, presets, specialties }: Props) {
  const query = useSearchParams();
  const href = translatedSearchHref(locale, new URLSearchParams(query.toString()), presets, specialties);
  return <LocaleLink locale={locale} href={href} />;
}

export function SiteNav({ locale, presets, specialties }: Props) {
  const pathname = usePathname() ?? '';
  const other = locale === 'en' ? 'ko' : 'en';
  const paths = clinicPaths(locale);
  const otherPaths = clinicPaths(other);
  const slug = pathname.startsWith(`${paths.directory}/`) ? pathname.slice(paths.directory.length + 1) : '';
  const inDirectory = pathname === paths.directory || Boolean(slug);
  const switchHref = slug ? otherPaths.detail(slug) : inDirectory ? otherPaths.directory : otherPaths.search;
  return (
    <nav aria-label={locale === 'en' ? 'Main navigation' : '주요 메뉴'}>
      <ul className="site-nav">
        <li>
          <Link href={paths.search} aria-current={pathname === paths.search ? 'page' : undefined}>
            {locale === 'en' ? 'Search clinics' : '지점 검색'}
          </Link>
        </li>
        <li>
          <Link href={paths.directory} aria-current={inDirectory ? 'page' : undefined}>
            {locale === 'en' ? 'All clinics' : '전체 지점'}
          </Link>
        </li>
        <li>
          {pathname === paths.search ? (
            <Suspense fallback={<LocaleLink locale={other} href={switchHref} />}>
              <SearchLocaleLink locale={other} presets={presets} specialties={specialties} />
            </Suspense>
          ) : <LocaleLink locale={other} href={switchHref} />}
        </li>
      </ul>
    </nav>
  );
}
