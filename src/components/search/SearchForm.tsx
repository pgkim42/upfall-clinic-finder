'use client';

import type { FormEvent, ReactNode, Ref } from 'react';
import { presetText, specialtyText } from '@/lib/clinic-copy';
import type { Specialty } from '@/lib/clinics';
import { clinicPaths, type Locale } from '@/lib/locale';
import {
  DEFAULT_RADIUS_KM,
  RADIUS_OPTIONS,
  type FormState,
  type PresetOption,
  type RadiusKm,
} from '@/lib/search-url';
import { searchCopy } from './search-copy';

type Props = {
  locale: Locale;
  presets: readonly PresetOption[];
  specialties: readonly Specialty[];
  form: FormState;
  busy: boolean;
  locating: boolean;
  locationNotice: ReactNode;
  firstPresetRef: Ref<HTMLInputElement>;
  onChange: (patch: Partial<FormState>) => void;
  onSubmit: () => void;
};

const CHEVRON = (
  <svg className="icon pill-select__chevron" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    <path d="m6 9 6 6 6-6" />
  </svg>
);

export function SearchForm({
  locale,
  presets,
  specialties,
  form,
  busy,
  locating,
  locationNotice,
  firstPresetRef,
  onChange,
  onSubmit,
}: Props) {
  const copy = searchCopy[locale];

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    onSubmit();
  }

  return (
    <form className="composer" id="search-form" role="search" aria-label={copy.formLabel} action={clinicPaths(locale).search} method="get" onSubmit={handleSubmit}>
      <div className="composer__main">
        <fieldset aria-describedby={locationNotice ? undefined : 'preset-help'}>
          <legend className="composer__label">{copy.origin}</legend>
          <div className="pill-row">
            {presets.map((preset, index) => (
              <label className="pill" key={preset.id}>
                <input
                  className="pill__input"
                  type="radio"
                  name="preset"
                  value={preset.id}
                  checked={form.origin === preset.id}
                  ref={index === 0 ? firstPresetRef : undefined}
                  onChange={() => onChange({ origin: preset.id })}
                />
                <span className="pill__face">{presetText(locale, preset.id, preset.label)}</span>
              </label>
            ))}
            <label className="pill">
              <input
                className="pill__input"
                type="radio"
                name="preset"
                value="current"
                checked={form.origin === 'current'}
                onChange={() => onChange({ origin: 'current' })}
              />
              <span className="pill__face">
                <svg className="icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                  <circle cx="12" cy="12" r="7" />
                  <circle cx="12" cy="12" r="2.5" />
                  <path d="M12 2v3M12 19v3M2 12h3M19 12h3" />
                </svg>
                {copy.useCurrent}
              </span>
            </label>
          </div>
          {locationNotice ? null : (
            <p className="muted composer__help" id="preset-help">
              {copy.currentHelp}
            </p>
          )}
        </fieldset>
        {locationNotice}
      </div>
      <div className="composer__filters" role="group" aria-label={copy.filters}>
        <div
          className={form.radiusKm === DEFAULT_RADIUS_KM ? 'pill-select' : 'pill-select is-active'}
          data-detect-ignore="nested-cards"
        >
          <label className="pill-select__name" htmlFor="radius">
            {copy.radius}
          </label>
          <select
            id="radius"
            name="radiusKm"
            value={form.radiusKm}
            onChange={(event) => onChange({ radiusKm: Number(event.target.value) as RadiusKm })}
          >
            {RADIUS_OPTIONS.map((radius) => (
              <option key={radius} value={radius}>
                {radius}km
              </option>
            ))}
          </select>
          {CHEVRON}
        </div>
        <div
          className={form.specialty === null ? 'pill-select' : 'pill-select is-active'}
          data-detect-ignore="nested-cards"
        >
          <label className="pill-select__name" htmlFor="specialty">
            {copy.specialty}
          </label>
          <select
            id="specialty"
            name="specialty"
            value={form.specialty ?? ''}
            onChange={(event) =>
              onChange({ specialty: specialties.find((s) => s === event.target.value) ?? null })
            }
          >
            <option value="">{copy.all}</option>
            {specialties.map((specialty) => (
              <option key={specialty} value={specialty}>
                {specialtyText(locale, specialty)}
              </option>
            ))}
          </select>
          {CHEVRON}
        </div>
        <label className="pill">
          <input
            className="pill__input"
            type="checkbox"
            name="saturday"
            value="true"
            checked={form.saturdayOnly}
            onChange={(event) => onChange({ saturdayOnly: event.target.checked })}
          />
          <span className="pill__face">
            <span className="pill__box">
              <svg className="pill__tick" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                <path d="m5 12.5 4.5 4.5L19 7.5" />
              </svg>
            </span>
            {copy.saturday}
          </span>
        </label>
      </div>
      <button
        className="btn btn--primary btn--search"
        type="submit"
        aria-disabled={busy || undefined}
        aria-busy={busy || undefined}
      >
        <span className="btn__spinner" aria-hidden="true" />
        <span className="btn__label">{locating ? copy.locating : busy ? copy.searching : copy.search}</span>
      </button>
    </form>
  );
}
