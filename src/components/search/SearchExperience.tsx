'use client';

import type { ReactNode } from 'react';
import type { Specialty } from '@/lib/clinics';
import type { FormState } from '@/lib/search-url';
import { SearchForm } from './SearchForm';
import { SearchResults } from './SearchResults';
import { StatusNotice } from './StatusNotice';
import { useClinicSearch, type InitialSearch } from './useClinicSearch';

type Props = {
  presets: readonly { id: string; label: string }[];
  specialties: readonly Specialty[];
  initialForm: FormState;
  initial: InitialSearch;
  intro: ReactNode;
};

export function SearchExperience({ presets, specialties, initialForm, initial, intro }: Props) {
  const { form, setForm, state, busy, search, retry, summaryRef, noticeTitleRef, firstPresetRef } =
    useClinicSearch(initial, initialForm);

  const locationNotice =
    state.kind === 'locationDenied' ? (
      <StatusNotice
        variant="info"
        role="alert"
        title="현재 위치를 사용할 수 없습니다"
        testId="location-denied"
        actions={presets.map((preset) => (
          <button
            key={preset.id}
            className="btn btn--secondary"
            type="button"
            onClick={() => search({ ...form, origin: preset.id as FormState['origin'] })}
          >
            {preset.label}으로 검색
          </button>
        ))}
      >
        <p className="notice__text">
          아래 기준 위치 중 하나를 선택해 검색하세요. 반경과 진료과 조건은 그대로 남아 있습니다.
        </p>
      </StatusNotice>
    ) : null;

  return (
    <>
      <section className="hero" aria-labelledby="hero-h">
        <div className="container hero__inner">
          {intro}
          <SearchForm
            presets={presets}
            specialties={specialties}
            form={form}
            busy={busy}
            locating={state.kind === 'locating'}
            locationNotice={locationNotice}
            firstPresetRef={firstPresetRef}
            onChange={(patch) => setForm((current) => ({ ...current, ...patch }))}
            onSubmit={() => search(form)}
          />
        </div>
      </section>
      <SearchResults
        state={state}
        presets={presets}
        summaryRef={summaryRef}
        noticeTitleRef={noticeTitleRef}
        onSearch={search}
        onRetry={retry}
      />
    </>
  );
}
