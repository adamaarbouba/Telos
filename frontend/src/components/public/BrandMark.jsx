/** The Telos mark: a rounded square with a stencil T. */
export default function BrandMark() {
  return (
    <svg className="brand-mark" viewBox="0 0 32 32" width="26" height="26" aria-hidden="true">
      <rect x="1.5" y="1.5" width="29" height="29" rx="8" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <text x="16" y="23" textAnchor="middle" fontFamily="Big Shoulders Stencil Display Variable, Impact, sans-serif" fontWeight="800" fontSize="21" fill="currentColor">T</text>
    </svg>
  );
}
