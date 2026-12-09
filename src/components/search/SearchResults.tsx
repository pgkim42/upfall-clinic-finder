import Link from 'next/link';
import { useMemo, type Ref } from 'react';
import { PromptPanel, StatusNotice } from './StatusNotice';
import { ClinicMapLazy } from '@/components/map/ClinicMapLazy';
import { clinicText, presetText, specialtyText } from '@/lib/clinic-copy';
import { clinicPaths, type Locale } from '@/lib/locale';
import { ResultCard } from './ResultCard';
import { searchCopy } from './search-copy';
import { ShareLinkButton } from './ShareLinkButton';
import type { SearchState } from './useClinicSearch';
import {
  RADIUS_OPTIONS,
  defaultForm,
  formToShareQuery,
  type FormState,
  type PresetOption,
  type SearchDto,
} from '@/lib/search-url';

type Props = {
  locale: Locale;
  state: SearchState;
  presets: readonly PresetOption[];
  summaryRef: Ref<HTMLHeadingElement>;
  noticeTitleRef: Ref<HTMLParagraphElement>;
  onSearch: (form: FormState) => void;
  onRetry: () => void;
};

function originLabel(locale: Locale, data: SearchDto): string {
  return data.origin.type === 'preset'
    ? presetText(locale, data.origin.id, data.origin.label)
    : searchCopy[locale].currentLocation;
}

// 공유 링크의 잘못된 값은 서버 문구가 주소창 키 이름(radiusKm, lat 등)을 그대로 담으므로
// 화면에서는 필드별 안내로 바꾼다. 같은 필드의 중복 지적은 한 번만 보여 준다.
// 한국어 화면의 API 오류는 서버 문구 그대로, 영어 화면은 같은 필드 안내를 영어로 보여 준다.
function issueTexts(locale: Locale, state: Extract<SearchState, { kind: 'invalid' }>): string[] {
  const copy = searchCopy[locale];
  if (state.source === 'api' && locale === 'ko') return state.issues.map((issue) => issue.message);
  const fields = [...new Set(state.issues.map((issue) => issue.field))];
  const fallback = state.source === 'api' ? copy.apiFallback : copy.linkFallback;
  return fields.length === 0 ? [fallback] : fields.map((field) => copy.linkIssues[field] ?? fallback);
}

function loadingOrigin(locale: Locale, presets: readonly PresetOption[], form: FormState): string {
  const preset = presets.find(({ id }) => id === form.origin);
  return preset ? presetText(locale, preset.id, preset.label) : searchCopy[locale].currentLocation;
}

const SKELETON_KEYS = ['a', 'b', 'c'] as const;

export function SearchResults({ locale, state, presets, summaryRef, noticeTitleRef, onSearch, onRetry }: Props) {
  const copy = searchCopy[locale];
  const paths = clinicPaths(locale);
  const busy = state.kind === 'loading' || state.kind === 'locating';
  const data = state.kind === 'results' ? state.data : null;
  const issues = state.kind === 'invalid' ? [...new Set(issueTexts(locale, state))] : [];
  // 폼만 바뀌어 다시 그려질 때 지도가 다시 맞춰지지 않도록 결과가 바뀔 때만 새로 만든다.
  const mapCenter = useMemo(
    () =>
      data
        ? { lat: data.origin.latitude, lng: data.origin.longitude, label: originLabel(locale, data) }
        : null,
    [data, locale],
  );
  const mapMarkers = useMemo(
    () =>
      data
        ? data.results.map((result, index) => ({
            id: result.id,
            name: clinicText(locale, result).name,
            lat: result.latitude,
            lng: result.longitude,
            href: clinicPaths(locale).detail(result.slug),
            index: index + 1,
          }))
        : [],
    [data, locale],
  );

  return (
    <section
      className="results-band"
      aria-labelledby="results-h"
      aria-busy={busy}
      data-testid="results-region"
      data-state={state.kind}
    >
      <div className="container results">
        {state.kind !== 'results' ? (
          <h2 id="results-h" className="sr-only">
            {copy.results}
          </h2>
        ) : null}

        {state.kind === 'idle' ? (
          <PromptPanel title={copy.idleTitle} testId="search-prompt">
            <p>{copy.defaultsText(presetText(locale, presets[0].id, presets[0].label))}</p>
            <Link className="btn btn--secondary" href={paths.directory}>
              {copy.directory}
            </Link>
          </PromptPanel>
        ) : null}

        {state.kind === 'locationDenied' ? (
          <PromptPanel title={copy.deniedPrompt} testId="search-prompt">
            <p>{copy.deniedPromptText}</p>
          </PromptPanel>
        ) : null}

        {state.kind === 'locating' ? (
          <StatusNotice variant="loading" role="status" title={copy.locatingTitle} titleRef={noticeTitleRef}>
            <p className="notice__text">{copy.locatingText}</p>
          </StatusNotice>
        ) : null}

        {state.kind === 'loading' ? (
          <>
            <StatusNotice variant="loading" role="status" title={copy.loadingTitle} titleRef={noticeTitleRef}>
              <p className="notice__text">{copy.loadingText(loadingOrigin(locale, presets, state.form), state.form.radiusKm)}</p>
            </StatusNotice>
            <ul className="skeleton-list" aria-hidden="true">
              {SKELETON_KEYS.map((key) => (
                <li className="skeleton-card" key={key}>
                  <span className="skeleton skeleton--title" />
                  <span className="skeleton skeleton--short" />
                  <div className="skeleton-specs">
                    <span className="skeleton" />
                    <span className="skeleton" />
                    <span className="skeleton" />
                  </div>
                </li>
              ))}
            </ul>
          </>
        ) : null}

        {state.kind === 'results' ? (
          <>
            <div className="summary" aria-live="polite">
              <div className="summary__text">
                <h2 id="results-h" tabIndex={-1} ref={summaryRef} data-testid="result-summary">
                  {copy.summary(originLabel(locale, state.data), state.data.filters.radiusKm, state.data.count)}
                </h2>
                <p className="muted">{copy.conditions(state.data.filters.specialty ? specialtyText(locale, state.data.filters.specialty) : null, state.data.filters.saturdayOnly)}</p>
              </div>
              <ShareLinkButton key={state.runId} path={formToShareQuery(state.form, locale)} locale={locale} />
            </div>
            <ol className="result-list" data-testid="result-list">
              {state.data.results.map((result, index) => (
                <ResultCard key={result.id} result={result} rank={index + 1} locale={locale} />
              ))}
            </ol>
            {mapCenter ? (
              <ClinicMapLazy
                center={mapCenter}
                radiusKm={state.data.filters.radiusKm}
                markers={mapMarkers}
                locale={locale}
                ariaLabel={copy.mapLabel(originLabel(locale, state.data), state.data.count)}
                note={copy.mapNote}
              />
            ) : null}
          </>
        ) : null}

        {state.kind === 'empty' ? (
          <StatusNotice
            variant="info"
            role="status"
            title={copy.emptyTitle}
            titleRef={noticeTitleRef}
            testId="empty-notice"
            actions={
              <>
                {RADIUS_OPTIONS.filter((radius) => radius > state.form.radiusKm).map((radius) => (
                  <button
                    key={radius}
                    className="btn btn--secondary"
                    type="button"
                    onClick={() => onSearch({ ...state.form, radiusKm: radius })}
                  >
                    {copy.widen(radius)}
                  </button>
                ))}
                {state.form.specialty ? (
                  <button
                    className="btn btn--secondary"
                    type="button"
                    onClick={() => onSearch({ ...state.form, specialty: null })}
                  >
                    {copy.relaxSpecialty}
                  </button>
                ) : null}
                {state.form.saturdayOnly ? (
                  <button
                    className="btn btn--secondary"
                    type="button"
                    onClick={() => onSearch({ ...state.form, saturdayOnly: false })}
                  >
                    {copy.relaxSaturday}
                  </button>
                ) : null}
              </>
            }
          >
            <p className="notice__text">{copy.empty(originLabel(locale, state.data), state.data.filters.radiusKm, state.data.filters.specialty ? specialtyText(locale, state.data.filters.specialty) : null, state.data.filters.saturdayOnly)}</p>
          </StatusNotice>
        ) : null}

        {state.kind === 'invalid' ? (
          <StatusNotice
            variant="error"
            role="alert"
            title={
              state.source === 'link' ? copy.linkInvalidTitle : copy.apiInvalidTitle
            }
            titleRef={noticeTitleRef}
            testId="invalid-notice"
            actions={
              <button className="btn btn--primary" type="button" onClick={() => onSearch(defaultForm(presets))}>
                {state.source === 'link' ? copy.linkReset : copy.apiReset}
              </button>
            }
          >
            {issues.length === 1 ? <p className="notice__text">{issues[0]}</p> : null}
            {issues.length > 1 ? (
              <ul className="notice__text">
                {issues.map((text) => (
                  <li key={text}>{text}</li>
                ))}
              </ul>
            ) : null}
          </StatusNotice>
        ) : null}

        {state.kind === 'error' ? (
          <StatusNotice
            variant="error"
            role="alert"
            title={copy.errorTitle}
            titleRef={noticeTitleRef}
            testId="error-notice"
            actions={
              <button className="btn btn--primary" type="button" onClick={onRetry}>
                {copy.retry}
              </button>
            }
          >
            <p className="notice__text">{copy.errorText}</p>
          </StatusNotice>
        ) : null}
      </div>
    </section>
  );
}
