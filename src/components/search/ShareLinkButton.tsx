'use client';

import { useEffect, useRef, useState } from 'react';
import type { Locale } from '@/lib/locale';
import { searchCopy } from './search-copy';
import styles from './ShareLinkButton.module.css';

type CopyState = { kind: 'idle' } | { kind: 'copied' } | { kind: 'failed'; url: string };

// path 는 좌표가 없는 공유 경로(예: /en?preset=gangnam&radiusKm=3)다.
export function ShareLinkButton({ path, locale }: { path: string; locale: Locale }) {
  const copyText = searchCopy[locale];
  const [copy, setCopy] = useState<CopyState>({ kind: 'idle' });
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (copy.kind === 'failed') inputRef.current?.select();
  }, [copy]);

  async function onCopy() {
    const url = `${window.location.origin}${path}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopy({ kind: 'copied' });
    } catch {
      setCopy({ kind: 'failed', url });
    }
  }

  return (
    <div className="share">
      <button className="btn btn--secondary" type="button" onClick={onCopy}>
        <svg className="icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
          <path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1" />
          <path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" />
        </svg>
        {copyText.copyLink}
      </button>
      <p
        className={copy.kind === 'copied' ? `share__status ${styles.copied}` : 'share__status'}
        role="status"
        aria-live="polite"
      >
        {copy.kind === 'copied'
          ? copyText.copied
          : copy.kind === 'failed'
            ? copyText.copyFailed
            : ''}
      </p>
      {copy.kind === 'failed' ? (
        <input
          ref={inputRef}
          className={styles.fallback}
          type="text"
          readOnly
          value={copy.url}
          aria-label={copyText.copyInput}
          onFocus={(event) => event.currentTarget.select()}
        />
      ) : null}
    </div>
  );
}
