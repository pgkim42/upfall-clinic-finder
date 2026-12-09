'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { PresetId } from '@/lib/clinics';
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

// 서버가 계산해 넘기는 첫 상태. 이후 결과는 오직 /api/clinics 응답에서 온다.
export type InitialSearch =
  | { kind: 'idle' }
  | { kind: 'results'; data: SearchDto }
  | { kind: 'invalidLink'; issues: IssueDto[] };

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

function clearTimer(timer: Timer): void {
  if (timer.current !== null) clearTimeout(timer.current);
  timer.current = null;
}
type Coords = { latitude: number; longitude: number };

function initialState(initial: InitialSearch, form: FormState): SearchState {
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
  initial: InitialSearch,
  initialForm: FormState,
  presets: readonly PresetOption[],
) {
  const [form, setForm] = useState<FormState>(initialForm);
  const [state, setState] = useState<SearchState>(() => initialState(initial, initialForm));

  const requestSeq = useRef(0);
  const controller = useRef<AbortController | null>(null);
  const lastRequest = useRef<{ form: FormState; coords?: Coords } | null>(null);
  const lastPreset = useRef<PresetId>(
    initialForm.origin === 'current' ? defaultForm(presets).origin : initialForm.origin,
  );
  const pendingFocus = useRef<FocusTarget | null>(null);
  // 폼 값의 최신본. 조건 변경 핸들러가 다음 렌더를 기다리지 않고 새 조건을 만든다.
  const formRef = useRef<FormState>(initialForm);
  const autoTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  // 결과(또는 확정된 결과 없음)를 한 번이라도 보였는지. 그 뒤부터 조건 변경이 자동 조회로 이어진다.
  const resultShown = useRef(initial.kind === 'results');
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
    request: { form: FormState; coords?: Coords },
    id: number,
    trigger: Trigger,
  ) => {
    const abort = new AbortController();
    controller.current = abort;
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
    try {
      const params = formToApiParams(request.form, request.coords);
      response = await fetch(`/api/clinics?${params.toString()}`, {
        signal: abort.signal,
        cache: 'no-store',
        headers: { Accept: 'application/json' },
      });
    } catch {
      fail();
      return;
    }
    if (isStale()) return;

    let body: unknown = null;
    try {
      body = await response.json();
    } catch {
      body = null;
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

    window.history.replaceState(null, '', formToShareQuery(request.form));
    resultShown.current = true;
    if (trigger === 'auto') {
      setAnnouncement(
        body.count === 0 ? '조건에 맞는 지점이 없습니다.' : `조건에 맞는 지점 ${body.count}곳을 찾았습니다.`,
      );
    }
    if (body.count === 0) {
      focusIfSubmitted('notice');
      setState({ kind: 'empty', form: request.form, data: body });
    } else {
      focusIfSubmitted('summary');
      setState({ kind: 'results', form: request.form, data: body, runId: id });
    }
  }, []);

  const search = useCallback(
    (next: FormState, trigger: Trigger = 'submit') => {
      controller.current?.abort();
      clearTimer(autoTimer);
      setAnnouncement('');
      const id = ++requestSeq.current;
      updateForm(next);

      if (next.origin !== 'current') {
        lastPreset.current = next.origin;
        const request = { form: next };
        lastRequest.current = request;
        setState({ kind: 'loading', form: next });
        void fetchResults(request, id, trigger);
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
            form: next,
            coords: { latitude: position.coords.latitude, longitude: position.coords.longitude },
          };
          lastRequest.current = request;
          setState({ kind: 'loading', form: next });
          void fetchResults(request, id, 'submit');
        },
        () => {
          if (id !== requestSeq.current) return;
          pendingFocus.current = 'preset';
          updateForm({ ...next, origin: lastPreset.current });
          setState({ kind: 'locationDenied' });
        },
        { timeout: 10000, maximumAge: 60000 },
      );
    },
    [fetchResults, updateForm],
  );

  // 결과를 본 뒤의 조건 변경은 입력이 멈추면 다시 조회한다. 현재 위치는 권한을 물어야 하므로
  // 검색 버튼을 눌렀을 때만 조회한다. 첫 결과 전에는 값만 바꾼다.
  const changeForm = useCallback(
    (patch: Partial<FormState>) => {
      const next = { ...formRef.current, ...patch };
      updateForm(next);
      clearTimer(autoTimer);
      if (!resultShown.current || next.origin === 'current') return;
      autoTimer.current = setTimeout(() => {
        autoTimer.current = null;
        search(next, 'auto');
      }, AUTO_SEARCH_DELAY_MS);
    },
    [search, updateForm],
  );

  // 사용자가 누른 "다시 시도" 한 번당 같은 조건의 요청 한 건.
  const retry = useCallback(() => {
    const request = lastRequest.current;
    if (!request) return;
    controller.current?.abort();
    clearTimer(autoTimer);
    setAnnouncement('');
    const id = ++requestSeq.current;
    pendingFocus.current = 'notice';
    setState({ kind: 'loading', form: request.form });
    void fetchResults(request, id, 'submit');
  }, [fetchResults]);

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
