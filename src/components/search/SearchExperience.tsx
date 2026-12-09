'use client';

import type { ReactNode } from 'react';
import type { Specialty } from '@/lib/clinics';
import type { FormState, PresetOption } from '@/lib/search-url';
import { SearchForm } from './SearchForm';
import { SearchResults } from './SearchResults';
import { StatusNotice } from './StatusNotice';
import { useClinicSearch, type InitialSearch } from './useClinicSearch';

type Props = {
  presets: readonly PresetOption[];
  specialties: readonly Specialty[];
  initialForm: FormState;
  initial: InitialSearch;
  intro: ReactNode;
};

export function SearchExperience({ presets, specialties, initialForm, initial, intro }: Props) {
  const {
    form,
    changeForm,
    state,
    busy,
    search,
    retry,
    announcement,
    summaryRef,
    noticeTitleRef,
    firstPresetRef,
  } = useClinicSearch(initial, initialForm, presets);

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
            onClick={() => search({ ...form, origin: preset.id })}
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
      {/* 검색을 한 번 시작한 뒤(idle 이 아닌 모든 상태)에는 히어로를 줄여 결과가 첫 화면에 보이게 한다 */}
      <section className={state.kind === 'idle' ? 'hero' : 'hero hero--compact'} aria-labelledby="hero-h">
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
            onChange={changeForm}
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
      <p className="sr-only" role="status" data-testid="search-announcement">
        {announcement}
      </p>
    </>
  );
}
