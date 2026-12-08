import { describe, it, expect } from 'vitest';
import { getClinics } from '@/lib/clinics';
import { formatHours, formatKm, parkingLabel, saturdayLabel } from '@/lib/format';

describe('format', () => {
  it('formatKm은 소수 둘째 자리까지 km를 붙인다', () => {
    expect(formatKm(0.8406)).toBe('0.84km');
    expect(formatKm(0)).toBe('0.00km');
    expect(formatKm(5.0392)).toBe('5.04km');
  });

  it('formatHours는 시간대 또는 휴무를 돌려준다', () => {
    expect(formatHours({ opens: '09:00', closes: '18:00' })).toBe('09:00-18:00');
    expect(formatHours(null)).toBe('휴무');
  });

  it('saturdayLabel은 토요일 진료 시간 또는 휴무를 돌려준다', () => {
    const base = getClinics()[0];
    const open = { ...base, openingHours: { ...base.openingHours, saturday: { opens: '09:00', closes: '13:00' } } };
    const closed = { ...base, openingHours: { ...base.openingHours, saturday: null } };
    expect(saturdayLabel(open)).toBe('토요일 09:00-13:00');
    expect(saturdayLabel(closed)).toBe('토요일 휴무');
  });

  it('parkingLabel은 주차 가능 여부를 한국어로 돌려준다', () => {
    expect(parkingLabel(true)).toBe('주차 가능');
    expect(parkingLabel(false)).toBe('주차 불가');
  });
});
