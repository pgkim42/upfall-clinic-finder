export const LOCALES = ['ko', 'en'] as const;
export type Locale = (typeof LOCALES)[number];

export function clinicPaths(locale: Locale) {
  const prefix = locale === 'en' ? '/en' : '';
  return {
    search: prefix || '/',
    directory: `${prefix}/clinics`,
    detail: (slug: string) => `${prefix}/clinics/${slug}`,
  };
}

type ClinicPage = 'search' | 'directory' | { slug: string };

export function clinicAlternates(locale: Locale, page: ClinicPage) {
  const path = (language: Locale) => {
    const paths = clinicPaths(language);
    return typeof page === 'string' ? paths[page] : paths.detail(page.slug);
  };
  const languages = { ko: path('ko'), en: path('en') };
  return { canonical: languages[locale], languages };
}
