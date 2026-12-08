'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { PresetId } from '@/lib/clinics';
import {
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

  useEffect(() => () => controller.current?.abort(), []);

  const fetchResults = useCallback(async (request: { form: FormState; coords?: Coords }, id: number) => {
    const abort = new AbortController();
    controller.current = abort;
    const isStale = () => id !== requestSeq.current;
    const fail = () => {
      if (isStale()) return;
      pendingFocus.current = 'notice';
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
      pendingFocus.current = 'notice';
      setState({ kind: 'invalid', source: 'api', issues: readIssues(body) });
      return;
    }
    if (!response.ok || !isSearchDto(body)) {
      fail();
      return;
    }

    window.history.replaceState(null, '', formToShareQuery(request.form));
    if (body.count === 0) {
      pendingFocus.current = 'notice';
      setState({ kind: 'empty', form: request.form, data: body });
    } else {
      pendingFocus.current = 'summary';
      setState({ kind: 'results', form: request.form, data: body, runId: id });
    }
  }, []);

  const search = useCallback(
    (next: FormState) => {
      controller.current?.abort();
      const id = ++requestSeq.current;
      setForm(next);

      if (next.origin !== 'current') {
        lastPreset.current = next.origin;
        const request = { form: next };
        lastRequest.current = request;
        setState({ kind: 'loading', form: next });
        void fetchResults(request, id);
        return;
      }

      if (!('geolocation' in navigator)) {
        pendingFocus.current = 'preset';
        setForm({ ...next, origin: lastPreset.current });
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
          void fetchResults(request, id);
        },
        () => {
          if (id !== requestSeq.current) return;
          pendingFocus.current = 'preset';
          setForm({ ...next, origin: lastPreset.current });
          setState({ kind: 'locationDenied' });
        },
        { timeout: 10000, maximumAge: 60000 },
      );
    },
    [fetchResults],
  );

  // 사용자가 누른 "다시 시도" 한 번당 같은 조건의 요청 한 건.
  const retry = useCallback(() => {
    const request = lastRequest.current;
    if (!request) return;
    controller.current?.abort();
    const id = ++requestSeq.current;
    pendingFocus.current = 'notice';
    setState({ kind: 'loading', form: request.form });
    void fetchResults(request, id);
  }, [fetchResults]);

  // 위치 권한 창을 기다리는 동안(locating)에는 새 검색을 막지 않는다. 오래된 콜백은 requestSeq 로 버려진다.
  const busy = state.kind === 'loading';

  return {
    form,
    setForm,
    state,
    busy,
    search,
    retry,
    summaryRef,
    noticeTitleRef,
    firstPresetRef,
  };
}
