import type { ReactNode, Ref } from 'react';

type NoticeVariant = 'info' | 'error' | 'loading';

const ICONS = {
  info: <path d="M12 11v6M12 7.5v.01" />,
  error: <path d="M12 10v4M12 17v.01" />,
} as const;

export function StatusNotice({
  variant,
  role,
  title,
  titleRef,
  actions,
  testId,
  children,
}: {
  variant: NoticeVariant;
  role: 'status' | 'alert';
  title: string;
  titleRef?: Ref<HTMLParagraphElement>;
  actions?: ReactNode;
  testId?: string;
  children?: ReactNode;
}) {
  const className = variant === 'loading' ? 'notice' : `notice notice--${variant}`;
  return (
    <div className={className} role={role} data-testid={testId}>
      {variant === 'loading' ? (
        <span className="notice__spinner" aria-hidden="true" />
      ) : (
        <svg className="icon notice__icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
          {variant === 'error' ? <path d="M12 3 2.5 20h19L12 3z" /> : <circle cx="12" cy="12" r="10" />}
          {ICONS[variant]}
        </svg>
      )}
      <div className="notice__body">
        <p className="notice__title" tabIndex={-1} ref={titleRef}>
          {title}
        </p>
        {children}
        {actions ? <div className="notice__actions">{actions}</div> : null}
      </div>
    </div>
  );
}

// 결과 영역의 안내 패널(첫 화면, 위치 거절 뒤). 알림이 아니므로 role 이 없다.
export function PromptPanel({
  title,
  testId,
  children,
}: {
  title: string;
  testId?: string;
  children: ReactNode;
}) {
  return (
    <div className="prompt" data-testid={testId}>
      <svg className="icon prompt__icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z" />
        <circle cx="12" cy="10" r="2.5" />
      </svg>
      <div className="prompt__body">
        <p className="notice__title">{title}</p>
        {children}
      </div>
    </div>
  );
}
