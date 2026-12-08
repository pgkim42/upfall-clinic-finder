'use client';

import { useEffect, useRef, useState } from 'react';
import styles from './ShareLinkButton.module.css';

type CopyState = { kind: 'idle' } | { kind: 'copied' } | { kind: 'failed'; url: string };

// path 는 좌표가 없는 공유 경로(예: /?preset=gangnam&radiusKm=3)다.
export function ShareLinkButton({ path }: { path: string }) {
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
        검색 조건 링크 복사
      </button>
      <p
        className={copy.kind === 'copied' ? `share__status ${styles.copied}` : 'share__status'}
        role="status"
        aria-live="polite"
      >
        {copy.kind === 'copied'
          ? '링크를 복사했습니다'
          : copy.kind === 'failed'
            ? '복사하지 못했습니다. 아래 주소를 직접 복사하세요.'
            : ''}
      </p>
      {copy.kind === 'failed' ? (
        <input
          ref={inputRef}
          className={styles.fallback}
          type="text"
          readOnly
          value={copy.url}
          aria-label="검색 조건 링크 주소"
          onFocus={(event) => event.currentTarget.select()}
        />
      ) : null}
    </div>
  );
}
