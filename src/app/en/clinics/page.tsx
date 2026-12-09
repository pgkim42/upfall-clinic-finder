import { ClinicDirectoryPage, clinicDirectoryMetadata } from '@/components/pages/ClinicDirectoryPage';

export const metadata = clinicDirectoryMetadata('en');

export default function EnglishClinicsPage() {
  return <ClinicDirectoryPage locale="en" />;
}
