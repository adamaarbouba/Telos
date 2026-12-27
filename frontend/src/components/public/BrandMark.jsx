/** A small round rubber-stamp mark: a ring, a serif T and a tick of ink. */
export default function BrandMark() {
  return (
    <svg className="brand-mark" viewBox="0 0 32 32" width="26" height="26" aria-hidden="true">
      <circle cx="16" cy="16" r="14" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <circle cx="16" cy="16" r="11" fill="none" stroke="currentColor" strokeWidth="0.7" strokeDasharray="1.5 2" />
      <text x="16" y="22" textAnchor="middle" fontFamily="Big Shoulders Stencil Display Variable, Impact, sans-serif" fontWeight="800" fontSize="19" fill="currentColor">T</text>
    </svg>
  );
}
