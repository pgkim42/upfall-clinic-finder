import { z } from 'zod';
import rawData from '../../data/clinics.json';

const slotSchema = z.object({ opens: z.string().min(1), closes: z.string().min(1) });

const clinicSchema = z.object({
  id: z.string().regex(/^C\d{2}$/),
  slug: z.string().min(1),
  name: z.string().min(1),
  address: z.object({
    country: z.string().min(1),
    city: z.string().min(1),
    district: z.string().min(1),
    display: z.string().min(1),
  }),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  specialty: z.string().min(1).brand<'Specialty'>(),
  openingHours: z.object({
    weekdays: slotSchema,
    saturday: slotSchema.nullable(),
    sunday: z.null(),
  }),
  parking: z.boolean(),
  source: z.string().min(1),
  updatedAt: z.string().min(1),
  faq: z.array(z.object({ question: z.string().min(1), answer: z.string().min(1) })).length(3),
});

const presetSchema = z.object({
  id: z.string().min(1).brand<'PresetId'>(),
  label: z.string().min(1),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
});

const dataSchema = z.object({
  version: z.string(),
  notice: z.string(),
  timezone: z.string(),
  presets: z.array(presetSchema).min(1),
  clinics: z.array(clinicSchema).min(1),
});

export type OpeningSlot = z.infer<typeof slotSchema>;
export type Clinic = z.infer<typeof clinicSchema>;
export type Preset = z.infer<typeof presetSchema>;
// 진료과와 기준 위치 ID 는 data/clinics.json 이 정한다. 브랜드 타입이라 검증된 데이터에서 온 값만 들어간다.
export type Specialty = Clinic['specialty'];
export type PresetId = Preset['id'];

function loadData(): z.infer<typeof dataSchema> {
  const parsed = dataSchema.safeParse(rawData);
  if (!parsed.success) {
    const detail = parsed.error.issues
      .map((issue) => `${issue.path.join('.') || '(root)'}: ${issue.message}`)
      .join('; ');
    throw new Error(`data/clinics.json 형식이 올바르지 않습니다: ${detail}`);
  }
  const data = parsed.data;
  const ids = new Set(data.clinics.map((c) => c.id));
  const slugs = new Set(data.clinics.map((c) => c.slug));
  if (ids.size !== data.clinics.length || slugs.size !== data.clinics.length) {
    throw new Error('data/clinics.json 형식이 올바르지 않습니다: 지점 id 또는 slug가 중복됩니다.');
  }
  return data;
}

const data = loadData();

export const SPECIALTIES: readonly Specialty[] = Array.from(
  new Set(data.clinics.map((c) => c.specialty)),
).sort((a, b) => a.localeCompare(b, 'ko'));

export function getNotice(): string {
  return data.notice;
}

export function getDatasetVersion(): string {
  return data.version;
}

export function getClinics(): readonly Clinic[] {
  return data.clinics;
}

export function getClinicById(id: string): Clinic | undefined {
  return data.clinics.find((c) => c.id === id);
}

export function getClinicBySlug(slug: string): Clinic | undefined {
  return data.clinics.find((c) => c.slug === slug);
}

export function getPresets(): readonly Preset[] {
  return data.presets;
}

export function getPresetById(id: string): Preset | undefined {
  return data.presets.find((p) => p.id === id);
}
