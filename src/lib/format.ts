import type { Clinic, OpeningSlot } from '@/lib/clinics';

export function formatKm(km: number): string {
  return `${km.toFixed(2)}km`;
}

export function formatHours(slot: OpeningSlot | null): string {
  return slot ? `${slot.opens}-${slot.closes}` : '휴무';
}

export function saturdayLabel(clinic: Clinic): string {
  const slot = clinic.openingHours.saturday;
  return slot ? `토요일 ${formatHours(slot)}` : '토요일 휴무';
}

export function parkingLabel(parking: boolean): string {
  return parking ? '주차 가능' : '주차 불가';
}
