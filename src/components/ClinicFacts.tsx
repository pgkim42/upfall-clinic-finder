import type { Clinic } from '@/lib/clinics';
import { parkingLabel } from '@/lib/format';

export function ClinicFacts({ clinic }: { clinic: Clinic }) {
  return (
    <section className="section" aria-labelledby="facts-h">
      <h2 id="facts-h">지점 정보</h2>
      <dl className="clinic-facts" data-testid="clinic-facts">
        <div>
          <dt>주소</dt>
          <dd>{clinic.address.display}</dd>
        </div>
        <div>
          <dt>진료과</dt>
          <dd>{clinic.specialty}</dd>
        </div>
        <div>
          <dt>주차</dt>
          <dd className={clinic.parking ? 'spec__yes' : 'spec__no'}>{parkingLabel(clinic.parking)}</dd>
        </div>
        <div>
          <dt>정보 출처</dt>
          <dd>
            {clinic.source}, 갱신일 {clinic.updatedAt}
          </dd>
        </div>
      </dl>
    </section>
  );
}
