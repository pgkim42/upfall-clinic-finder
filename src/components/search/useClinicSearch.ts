'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { PresetId } from '@/lib/clinics';
import type { Locale } from '@/lib/locale';
import {
  AUTO_SEARCH_DELAY_MS,
  defaultForm,
  formToApiParams,
  formToShareQuery,
  type FormState,
  type IssueDto,
  type PresetOption,
  type SearchDto,
} from '@/lib/search-url';
import { searchCopy } from './search-copy';

// 서버가 계산해 넘기는 첫 상태. 이후 결과는 오직 /api/clinics 응답에서 온다.
export type InitialSearch =
  | { kind: 'idle' }
  | { kind: 'results'; data: SearchDto }
  | { kind: 'invalidLink'; issues: IssueDto[] };

type SearchStart = InitialSearch | { kind: 'restorePreset' };

export type SearchState =
  | { kind: 'idle' }
  | { kind: 'locating' }
  | { kind: 'loading'; form: FormState }
  | { kind: 'results'; form: FormState; data: SearchDto; runId: number }
  | { kind: 'empty'; form: FormState; data: SearchDto }
  | { kind: 'locationDenied' }
  | { kind: 'invalid'; source: 'api' | 'link'; issues: IssueDto[] }
  | { kind: 'error'; form: FormState };

type FocusTarget = 'summary' | 'notice' | 'preset';
// submit: 이용자가 검색, 제안, 다시 시도 버튼을 눌렀다. auto: 결과를 본 뒤 조건을 바꿔 다시 조회한다.
type Trigger = 'submit' | 'auto';
type Timer = { current: ReturnType<typeof setTimeout> | null };
const SEARCH_TIMEOUT_MS = 12_000;

function clearTimer(timer: Timer): void {
  if (timer.current !== null) clearTimeout(timer.current);
  timer.current = null;
}
type Coords = { latitude: number; longitude: number };
type SearchRequest = { readonly form: FormState; readonly coords?: Coords };

function initialState(initial: SearchStart, form: FormState): SearchState {
  if (initial.kind === 'restorePreset') return { kind: 'loading', form };
  if (initial.kind === 'results') {
    return initial.data.count > 0
      ? { kind: 'results', form, data: initial.data, runId: 0 }
      : { kind: 'empty', form, data: initial.data };
  }
  if (initial.kind === 'invalidLink') {
    return { kind: 'invalid', source: 'link', issues: initial.issues };
  }
  return { kind: 'idle' };
}

function isSearchDto(value: unknown): value is SearchDto {
  if (typeof value !== 'object' || value === null) return false;
  const body = value as Partial<SearchDto>;
  return typeof body.count === 'number' && Array.isArray(body.results) && !!body.origin;
}

function readIssues(body: unknown): IssueDto[] {
  const issues = (body as { error?: { issues?: unknown } } | null)?.error?.issues;
  if (!Array.isArray(issues)) return [];
  return issues.flatMap((issue) => {
    const { field, message } = (issue ?? {}) as Partial<IssueDto>;
    return typeof field === 'string' && typeof message === 'string' ? [{ field, message }] : [];
  });
}

export function useClinicSearch(
  initial: SearchStart,
  initialForm: FormState,
  presets: readonly PresetOption[],
  locale: Locale,
) {
  const [form, setForm] = useState<FormState>(initialForm);
  const [state, setState] = useState<SearchState>(() => initialState(initial, initialForm));

  const requestSeq = useRef(0);
  const controller = useRef<AbortController | null>(null);
  const lastRequest = useRef<SearchRequest | null>(null);
  const lastPreset = useRef<PresetId>(
    initialForm.origin === 'current' ? defaultForm(presets).origin : initialForm.origin,
  );
  const pendingFocus = useRef<FocusTarget | null>(null);
  // 폼 값의 최신본. 조건 변경 핸들러가 다음 렌더를 기다리지 않고 새 조건을 만든다.
  const formRef = useRef<FormState>(initialForm);
  const autoTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastResult = useRef(state.kind === 'results' || state.kind === 'empty' ? state : null);
  // 자동 조회는 포커스를 옮기지 않으므로 결과를 이 문장으로 알린다(상시 role=status 영역).
  const [announcement, setAnnouncement] = useState('');

  const summaryRef = useRef<HTMLHeadingElement | null>(null);
  const noticeTitleRef = useRef<HTMLParagraphElement | null>(null);
  const firstPresetRef = useRef<HTMLInputElement | null>(null);

  // 상태가 화면에 반영된 뒤에 포커스를 옮긴다(첫 렌더에서는 옮기지 않는다).
  useEffect(() => {
    const target = pendingFocus.current;
    if (!target) return;
    pendingFocus.current = null;
    const element =
      target === 'summary'
        ? summaryRef.current
        : target === 'notice'
          ? noticeTitleRef.current
          : firstPresetRef.current;
    element?.focus();
  }, [state]);

  useEffect(
    () => () => {
      requestSeq.current += 1;
      controller.current?.abort();
      clearTimer(autoTimer);
    },
    [],
  );

  const updateForm = useCallback((next: FormState) => {
    formRef.current = next;
    setForm(next);
  }, []);

  const fetchResults = useCallback(async (
    request: SearchRequest,
    id: number,
    trigger: Trigger,
  ) => {
    const abort = new AbortController();
    controller.current = abort;
    lastRequest.current = request;
    setState({ kind: 'loading', form: request.form });
    const deadline = setTimeout(() => abort.abort(), SEARCH_TIMEOUT_MS);
    const isStale = () => id !== requestSeq.current;
    const focusIfSubmitted = (target: FocusTarget) => {
      if (trigger === 'submit') pendingFocus.current = target;
    };
    const fail = () => {
      if (isStale()) return;
      focusIfSubmitted('notice');
      setState({ kind: 'error', form: request.form });
    };

    let response: Response;
    let body: unknown;
    try {
      const params = formToApiParams(request.form, request.coords);
      response = await fetch(`/api/clinics?${params.toString()}`, {
        signal: abort.signal,
        cache: 'no-store',
        headers: { Accept: 'application/json' },
      });
      if (isStale()) return;
      try {
        body = await response.json();
      } catch (error) {
        if (abort.signal.aborted || response.status !== 400) throw error;
        body = null;
      }
    } catch {
      fail();
      return;
    } finally {
      clearTimeout(deadline);
      if (controller.current === abort) controller.current = null;
    }
    if (isStale()) return;

    if (response.status === 400) {
      focusIfSubmitted('notice');
      setState({ kind: 'invalid', source: 'api', issues: readIssues(body) });
      return;
    }
    if (!response.ok || !isSearchDto(body)) {
      fail();
      return;
    }

    window.history.replaceState(null, '', formToShareQuery(request.form, locale));
    if (trigger === 'auto') {
      setAnnouncement(searchCopy[locale].found(body.count));
    }
    const result = body.count === 0
      ? ({ kind: 'empty', form: request.form, data: body } as const)
      : ({ kind: 'results', form: request.form, data: body, runId: id } as const);
    lastResult.current = result;
    focusIfSubmitted(result.kind === 'empty' ? 'notice' : 'summary');
    setState(result);
  }, [locale]);

  useEffect(() => {
    if (initial.kind === 'restorePreset') {
      void fetchResults({ form: initialForm }, ++requestSeq.current, 'auto');
    }
  }, [fetchResults, initial.kind, initialForm]);

  const search = useCallback(
    (next: FormState, trigger: Trigger = 'submit') => {
      controller.current?.abort();
      clearTimer(autoTimer);
      setAnnouncement('');
      const id = ++requestSeq.current;
      updateForm(next);

      if (next.origin !== 'current') {
        lastPreset.current = next.origin;
        void fetchResults({ form: next }, id, trigger);
        return;
      }

      if (!('geolocation' in navigator)) {
        pendingFocus.current = 'preset';
        updateForm({ ...next, origin: lastPreset.current });
        setState({ kind: 'locationDenied' });
        return;
      }

      setState({ kind: 'locating' });
      navigator.geolocation.getCurrentPosition(
        (position) => {
          if (id !== requestSeq.current) return;
          const request = {
            form: formRef.current,
            coords: { latitude: position.coords.latitude, longitude: position.coords.longitude },
          };
          void fetchResults(request, id, 'submit');
        },
        () => {
          if (id !== requestSeq.current) return;
          pendingFocus.current = 'preset';
          updateForm({ ...formRef.current, origin: lastPreset.current });
          setState({ kind: 'locationDenied' });
        },
        { timeout: 10000, maximumAge: 60000 },
      );
    },
    [fetchResults, updateForm],
  );

  // 첫 제출 전에는 입력만 바꾼다. 시작한 조회의 조건이 바뀌면 더 이상 지난 조건을 게시하지 않는다.
  const changeForm = useCallback(
    (patch: Partial<FormState>) => {
      const next = { ...formRef.current, ...patch };
      updateForm(next);
      clearTimer(autoTimer);

      const loading = state.kind === 'loading';
      const locating = state.kind === 'locating';
      const coords = state.kind === 'loading' && state.form.origin === 'current' && next.origin === 'current'
        ? lastRequest.current?.coords
        : undefined;
      const needsLocation = next.origin === 'current' && !coords;
      if (needsLocation && !loading) return;
      if (!lastResult.current && !loading && !locating) return;

      if (loading || locating) {
        requestSeq.current += 1;
        controller.current?.abort();
        pendingFocus.current = null;
        if (needsLocation) {
          setState(lastResult.current ?? { kind: 'idle' });
          return;
        }
        setState({ kind: 'loading', form: next });
      }
      autoTimer.current = setTimeout(() => {
        autoTimer.current = null;
        if (coords) {
          void fetchResults({ form: next, coords }, ++requestSeq.current, 'auto');
        } else {
          search(next, 'auto');
        }
      }, AUTO_SEARCH_DELAY_MS);
    },
    [fetchResults, search, state, updateForm],
  );

  // 다시 시도는 현재 표시된 조건을 사용한다. 위치가 이미 확인된 경우에만 그 좌표를 재사용한다.
  const retry = useCallback(() => {
    const request = lastRequest.current;
    if (!request) return;
    const form = formRef.current;
    if (form.origin === 'current' && !request.coords) {
      search(form);
      return;
    }
    controller.current?.abort();
    clearTimer(autoTimer);
    setAnnouncement('');
    const id = ++requestSeq.current;
    pendingFocus.current = 'notice';
    void fetchResults({ form, coords: form.origin === 'current' ? request.coords : undefined }, id, 'submit');
  }, [fetchResults, search]);

  // 위치 권한 창을 기다리는 동안(locating)에는 새 검색을 막지 않는다. 오래된 콜백은 requestSeq 로 버려진다.
  const busy = state.kind === 'loading';

  return {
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
  };
}
