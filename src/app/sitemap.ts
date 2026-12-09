import type { MetadataRoute } from 'next';
import { getClinics } from '@/lib/clinics';
import { clinicPaths, LOCALES } from '@/lib/locale';
import { absoluteUrl } from '@/lib/site';

export default function sitemap(): MetadataRoute.Sitemap {
  const clinics = getClinics();
  const latest = clinics
    .map((clinic) => clinic.updatedAt)
    .reduce((max, value) => (value > max ? value : max));
  return LOCALES.flatMap((locale) => {
    const paths = clinicPaths(locale);
    return [
      { url: absoluteUrl(paths.search), lastModified: latest },
      { url: absoluteUrl(paths.directory), lastModified: latest },
      ...clinics.map((clinic) => ({
        url: absoluteUrl(paths.detail(clinic.slug)),
        lastModified: clinic.updatedAt,
      })),
    ];
  });
}
