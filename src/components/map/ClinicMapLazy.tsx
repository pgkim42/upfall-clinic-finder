'use client';

import dynamic from 'next/dynamic';
import type { CSSProperties } from 'react';
import type { ClinicMapProps } from './ClinicMap';

// 지도는 브라우저에서만 그린다. 불러오는 동안에도 같은 높이의 빈 상자를 두어 레이아웃이 밀리지 않게 한다.
const ClinicMap = dynamic(() => import('./ClinicMap'), {
  ssr: false,
  loading: () => <div className="clinic-map__canvas clinic-map__placeholder" aria-hidden="true" />,
});

type Props = ClinicMapProps & { note: string };

export function ClinicMapLazy({ note, ...mapProps }: Props) {
  return (
    <div className="clinic-map" style={{ '--map-height': `${mapProps.height}px` } as CSSProperties}>
      <ClinicMap {...mapProps} />
      <p className="clinic-map__note">{note}</p>
    </div>
  );
}
