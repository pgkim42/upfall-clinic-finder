import type { Metadata } from 'next';
import { ClinicSearchPage, type RawSearchParams } from '@/components/pages/ClinicSearchPage';
import { clinicAlternates } from '@/lib/locale';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: '가까운 지점 찾기',
  description:
    '기준 위치와 반경, 진료과, 토요일 운영 조건을 골라 가까운 업폴 데모클리닉 지점을 거리순으로 찾아 보세요. 채용 과제용 가상 기관 데모입니다.',
  alternates: clinicAlternates('ko', 'search'),
};

export default function HomePage({ searchParams }: { searchParams: Promise<RawSearchParams> }) {
  return <ClinicSearchPage locale="ko" searchParams={searchParams} />;
}
