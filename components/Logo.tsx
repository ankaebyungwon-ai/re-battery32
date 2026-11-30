/* Logo — 배터리 윤곽 + 되돌아가는 화살표 (직접 그림) */
export default function Logo() {
  return (
    <svg viewBox="0 0 26 30" aria-hidden="true" focusable="false">
      <rect x="3" y="5" width="20" height="24" rx="3" fill="none" stroke="currentColor" strokeWidth="2.4" />
      <rect x="9" y="1" width="8" height="4" rx="1" fill="currentColor" />
      <path d="M8 19a5 5 0 1 0 2-6" fill="none" stroke="var(--hv)" strokeWidth="2.2" />
      <path d="M8 11v3h3" fill="none" stroke="var(--hv)" strokeWidth="2.2" />
    </svg>
  );
}
