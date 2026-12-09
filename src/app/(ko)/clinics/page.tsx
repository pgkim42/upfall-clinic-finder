import { ClinicDirectoryPage, clinicDirectoryMetadata } from '@/components/pages/ClinicDirectoryPage';

export const metadata = clinicDirectoryMetadata('ko');

export default function ClinicsPage() {
  return <ClinicDirectoryPage locale="ko" />;
}
