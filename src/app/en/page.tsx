import type { Metadata } from 'next';
import { ClinicSearchPage, type RawSearchParams } from '@/components/pages/ClinicSearchPage';
import { clinicAlternates } from '@/lib/locale';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Find nearby clinics',
  description:
    'Choose a starting point, radius, specialty, and Saturday hours to find the nearest Upfall Demo Clinic branches. A fictional clinic demo built for a hiring assignment.',
  alternates: clinicAlternates('en', 'search'),
};

export default function HomePage({ searchParams }: { searchParams: Promise<RawSearchParams> }) {
  return <ClinicSearchPage locale="en" searchParams={searchParams} />;
}
