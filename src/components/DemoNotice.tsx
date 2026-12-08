import { getNotice } from '@/lib/clinics';

export function DemoNotice() {
  return (
    <div className="demo-notice" role="note" aria-label="가상 기관 안내">
      <div className="container demo-notice__inner">
        <svg className="icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
          <circle cx="12" cy="12" r="10" />
          <path d="M12 11v6M12 7.5v.01" />
        </svg>
        <p>{getNotice()}</p>
      </div>
    </div>
  );
}
