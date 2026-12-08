import type { MetadataRoute } from 'next';
import { getClinics } from '@/lib/clinics';
import { absoluteUrl } from '@/lib/site';

export default function sitemap(): MetadataRoute.Sitemap {
  const clinics = getClinics();
  const latest = clinics
    .map((clinic) => clinic.updatedAt)
    .reduce((max, value) => (value > max ? value : max));
  return [
    { url: absoluteUrl('/'), lastModified: latest },
    { url: absoluteUrl('/clinics'), lastModified: latest },
    ...clinics.map((clinic) => ({
      url: absoluteUrl(`/clinics/${clinic.slug}`),
      lastModified: clinic.updatedAt,
    })),
  ];
}
