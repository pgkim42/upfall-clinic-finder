import { getClinics, getDatasetVersion } from '@/lib/clinics';
import type { Locale } from '@/lib/locale';

export const SITE_NAME = '업폴 데모클리닉 (가상)';

function resolveSiteUrl(): string {
  const explicit = process.env.SITE_URL;
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  const raw = explicit || (vercel ? `https://${vercel}` : 'http://localhost:3000');
  return raw.replace(/\/+$/, '');
}

export const siteUrl: string = resolveSiteUrl();

export const isIndexable = process.env.SITE_INDEXABLE === 'true';

export function absoluteUrl(path: string): string {
  if (!path.startsWith('/')) {
    throw new Error(`absoluteUrl 경로는 '/'로 시작해야 합니다: ${path}`);
  }
  return `${siteUrl}${path}`;
}

export const DATA_SOURCE: string = getClinics()[0].source;

export function sourceText(locale: Locale, source = DATA_SOURCE): string {
  return locale === 'en' ? `Upfall hiring assignment dataset v${getDatasetVersion()}` : source;
}
