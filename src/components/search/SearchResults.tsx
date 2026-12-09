import Link from 'next/link';
import { useMemo, type Ref } from 'react';
import { PromptPanel, StatusNotice } from './StatusNotice';
import { ClinicMapLazy } from '@/components/map/ClinicMapLazy';
import { ResultCard } from './ResultCard';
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
  state: SearchState;
  presets: readonly PresetOption[];
  summaryRef: Ref<HTMLHeadingElement>;
  noticeTitleRef: Ref<HTMLParagraphElement>;
  onSearch: (form: FormState) => void;
  onRetry: () => void;
};

function originLabel(data: SearchDto): string {
  return data.origin.type === 'preset' ? data.origin.label : '현재 위치';
}

function conditionsLine(filters: SearchDto['filters']): string {
  const specialty = filters.specialty ? `진료과 ${filters.specialty}` : '진료과 전체';
  const saturday = filters.saturdayOnly ? '토요일 운영 지점만' : '토요일 운영 조건 없음';
  return `${specialty}, ${saturday}`;
}

function emptyText(data: SearchDto): string {
  const { radiusKm, specialty, saturdayOnly } = data.filters;
  const conditions = [specialty ? `${specialty}` : null, saturdayOnly ? '토요일 운영' : null]
    .filter(Boolean)
    .join(' ');
  return `${originLabel(data)}에서 ${radiusKm}km 이내에 ${conditions ? `${conditions} ` : ''}지점이 없습니다. 반경을 넓히거나 조건을 풀어 보세요.`;
}

// 공유 링크의 잘못된 값은 서버 문구가 주소창 키 이름(radiusKm, lat 등)을 그대로 담으므로
// 화면에서는 필드별 한국어 안내로 바꾼다. 같은 필드의 중복 지적은 한 번만 보여 준다.
const LINK_ISSUE_TEXT: Record<string, string> = {
  preset: '기준 위치가 올바르지 않습니다. 기준점 하나만 고르거나 위도와 경도를 함께 지정해 주세요.',
  lat: '위도가 올바르지 않습니다. 위도는 -90 이상 90 이하의 숫자로, 경도와 함께 지정해 주세요.',
  lng: '경도가 올바르지 않습니다. 경도는 -180 이상 180 이하의 숫자로, 위도와 함께 지정해 주세요.',
  radiusKm: '반경은 1, 3, 5, 10km 중 하나로 골라 주세요.',
  specialty: '진료과가 올바르지 않습니다. 제공된 진료과 중 하나를 고르거나 비워 두세요.',
  saturday: '토요일 운영 조건이 올바르지 않습니다. 켜짐 또는 꺼짐 중 하나만 지정해 주세요.',
};

function issueTexts(state: Extract<SearchState, { kind: 'invalid' }>): string[] {
  if (state.source === 'api') return state.issues.map((issue) => issue.message);
  const fields = [...new Set(state.issues.map((issue) => issue.field))];
  return fields.map((field) => LINK_ISSUE_TEXT[field] ?? '공유 링크의 검색 조건을 확인해 주세요.');
}

const SKELETON_KEYS = ['a', 'b', 'c'] as const;

export function SearchResults({ state, presets, summaryRef, noticeTitleRef, onSearch, onRetry }: Props) {
  const busy = state.kind === 'loading' || state.kind === 'locating';
  const data = state.kind === 'results' ? state.data : null;
  const issues = state.kind === 'invalid' ? [...new Set(issueTexts(state))] : [];
  // 폼만 바뀌어 다시 그려질 때 지도가 다시 맞춰지지 않도록 결과가 바뀔 때만 새로 만든다.
  const mapCenter = useMemo(
    () =>
      data
        ? { lat: data.origin.latitude, lng: data.origin.longitude, label: originLabel(data) }
        : null,
    [data],
  );
  const mapMarkers = useMemo(
    () =>
      data
        ? data.results.map((result, index) => ({
            id: result.id,
            name: result.name,
            lat: result.latitude,
            lng: result.longitude,
            href: `/clinics/${result.slug}`,
            index: index + 1,
          }))
        : [],
    [data],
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
            검색 결과
          </h2>
        ) : null}

        {state.kind === 'idle' ? (
          <PromptPanel title="기준 위치를 고르고 검색해 보세요" testId="search-prompt">
            <p>
              기본 조건은 강남 기준점, 반경 3km, 진료과 전체입니다. 조건을 바꾸지 않아도 바로 검색할 수
              있습니다.
            </p>
            <Link className="btn btn--secondary" href="/clinics">
              전체 지점 보기
            </Link>
          </PromptPanel>
        ) : null}

        {state.kind === 'locationDenied' ? (
          <PromptPanel title="기준점으로 검색해 보세요" testId="search-prompt">
            <p>위 기준 위치에서 기준점을 고르고 검색을 누르면 가까운 순서로 지점을 보여 드립니다.</p>
          </PromptPanel>
        ) : null}

        {state.kind === 'locating' ? (
          <StatusNotice variant="loading" role="status" title="위치를 확인하는 중입니다" titleRef={noticeTitleRef}>
            <p className="notice__text">브라우저가 위치 권한을 물으면 허용해 주세요. 위치 정보는 주소창에 남기지 않습니다.</p>
          </StatusNotice>
        ) : null}

        {state.kind === 'loading' ? (
          <>
            <StatusNotice variant="loading" role="status" title="검색 중입니다…" titleRef={noticeTitleRef}>
              <p className="notice__text">
                {presets.find((preset) => preset.id === state.form.origin)?.label ?? '현재 위치'}
                에서 {state.form.radiusKm}km 이내 지점을 찾고 있습니다.
              </p>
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
                  {originLabel(state.data)}에서 {state.data.filters.radiusKm}km 이내 {state.data.count}곳, 가까운 순
                </h2>
                <p className="muted">{conditionsLine(state.data.filters)}</p>
              </div>
              <ShareLinkButton key={state.runId} path={formToShareQuery(state.form)} />
            </div>
            <ol className="result-list" data-testid="result-list">
              {state.data.results.map((result, index) => (
                <ResultCard key={result.id} result={result} rank={index + 1} />
              ))}
            </ol>
            {mapCenter ? (
              <ClinicMapLazy
                center={mapCenter}
                radiusKm={state.data.filters.radiusKm}
                markers={mapMarkers}
                ariaLabel={`지도: ${originLabel(state.data)} 주변 검색 결과 ${state.data.count}곳`}
                note="지도 정보는 위 목록과 같습니다"
              />
            ) : null}
          </>
        ) : null}

        {state.kind === 'empty' ? (
          <StatusNotice
            variant="info"
            role="status"
            title="조건에 맞는 지점이 없습니다"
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
                    반경 {radius}km로 넓히기
                  </button>
                ))}
                {state.form.specialty ? (
                  <button
                    className="btn btn--secondary"
                    type="button"
                    onClick={() => onSearch({ ...state.form, specialty: null })}
                  >
                    진료과 조건 풀기
                  </button>
                ) : null}
                {state.form.saturdayOnly ? (
                  <button
                    className="btn btn--secondary"
                    type="button"
                    onClick={() => onSearch({ ...state.form, saturdayOnly: false })}
                  >
                    토요일 조건 풀기
                  </button>
                ) : null}
              </>
            }
          >
            <p className="notice__text">{emptyText(state.data)}</p>
          </StatusNotice>
        ) : null}

        {state.kind === 'invalid' ? (
          <StatusNotice
            variant="error"
            role="alert"
            title={
              state.source === 'link'
                ? '공유 링크의 조건이 올바르지 않습니다'
                : '검색 조건이 올바르지 않습니다'
            }
            titleRef={noticeTitleRef}
            testId="invalid-notice"
            actions={
              <button className="btn btn--primary" type="button" onClick={() => onSearch(defaultForm(presets))}>
                {state.source === 'link' ? '기본 조건으로 검색' : '기본 조건으로 되돌리기'}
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
            title="검색 결과를 불러오지 못했습니다"
            titleRef={noticeTitleRef}
            testId="error-notice"
            actions={
              <button className="btn btn--primary" type="button" onClick={onRetry}>
                다시 시도
              </button>
            }
          >
            <p className="notice__text">
              네트워크 상태를 확인한 뒤 다시 시도해 주세요. 화면에 표시된 조건으로 검색합니다.
            </p>
          </StatusNotice>
        ) : null}
      </div>
    </section>
  );
}
