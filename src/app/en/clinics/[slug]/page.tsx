import type { Metadata } from 'next';
import { ClinicDetailPage, clinicDetailMetadata } from '@/components/pages/ClinicDetailPage';
import { getClinics } from '@/lib/clinics';

type PageProps = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return getClinics().map((clinic) => ({ slug: clinic.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  return clinicDetailMetadata('en', slug);
}

export default async function EnglishClinicDetailRoute({ params }: PageProps) {
  const { slug } = await params;
  return <ClinicDetailPage locale="en" slug={slug} />;
}
