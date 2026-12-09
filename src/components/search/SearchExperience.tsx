'use client';

import { useSearchParams } from 'next/navigation';
import { useState, type ReactNode } from 'react';
import { presetText } from '@/lib/clinic-copy';
import type { Specialty } from '@/lib/clinics';
import type { Locale } from '@/lib/locale';
import { formFromSearchParams, type FormState, type PresetOption } from '@/lib/search-url';
import { searchCopy } from './search-copy';
import { SearchForm } from './SearchForm';
import { SearchResults } from './SearchResults';
import { StatusNotice } from './StatusNotice';
import { useClinicSearch, type InitialSearch } from './useClinicSearch';

type Props = {
  locale: Locale;
  presets: readonly PresetOption[];
  specialties: readonly Specialty[];
  initialQuery: string;
  initialForm: FormState;
  initial: InitialSearch;
  intro: ReactNode;
};

export function SearchExperience(props: Props) {
  const query = useSearchParams().toString();
  const hasQuery = query !== '';
  const [entry, setEntry] = useState({ hasQuery, revision: 0 });
  if (entry.hasQuery !== hasQuery) {
    // 결과 주소 갱신은 폼을 유지한다. 조건 없는 주소로 돌아올 때만 새 검색을 시작한다.
    setEntry({ hasQuery, revision: hasQuery ? entry.revision : entry.revision + 1 });
  }
  return <SearchSession key={entry.revision} {...props} query={query} />;
}

function SearchSession({ locale, presets, specialties, initialQuery, initialForm, initial, intro, query }: Props & { query: string }) {
  const [start] = useState(() => {
    const params = new URLSearchParams(query);
    params.sort();
    if (params.toString() === initialQuery) return { form: initialForm, initial };

    // On back navigation, the restored server props can predate the current URL.
    const form = formFromSearchParams(params, presets, specialties);
    return {
      form,
      initial: { kind: form.origin !== 'current' && form.origin === params.get('preset') ? 'restorePreset' : 'idle' } as const,
    };
  });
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
  } = useClinicSearch(start.initial, start.form, presets, locale);
  const copy = searchCopy[locale];

  const locationNotice =
    state.kind === 'locationDenied' ? (
      <StatusNotice
        variant="info"
        role="alert"
        title={copy.deniedTitle}
        testId="location-denied"
        actions={presets.map((preset) => (
          <button
            key={preset.id}
            className="btn btn--secondary"
            type="button"
            onClick={() => search({ ...form, origin: preset.id })}
          >
            {copy.searchFrom(presetText(locale, preset.id, preset.label))}
          </button>
        ))}
      >
        <p className="notice__text">
          {copy.deniedText}
        </p>
      </StatusNotice>
    ) : null;

  return (
    <>
      {/* 서버가 결과나 잘못된 링크로 진입시킨 경우만 히어로를 줄인다. 첫 방문의 첫 검색에서는 폼 위치가 움직이지 않도록 그대로 둔다 */}
      <section className={start.initial.kind === 'idle' ? 'hero' : 'hero hero--compact'} aria-labelledby="hero-h">
        <div className="container hero__inner">
          {intro}
          <SearchForm
            locale={locale}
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
        locale={locale}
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
