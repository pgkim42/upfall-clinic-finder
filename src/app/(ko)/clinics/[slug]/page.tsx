import type { Metadata } from 'next';
import { ClinicDetailPage, clinicDetailMetadata } from '@/components/pages/ClinicDetailPage';
import { getClinics } from '@/lib/clinics';

export const dynamicParams = false;

type PageProps = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return getClinics().map((clinic) => ({ slug: clinic.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  return clinicDetailMetadata('ko', slug);
}

export default async function ClinicDetailRoute({ params }: PageProps) {
  const { slug } = await params;
  return <ClinicDetailPage locale="ko" slug={slug} />;
}
