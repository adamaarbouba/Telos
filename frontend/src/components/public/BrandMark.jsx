/** The Telos mark: a rounded square with a stencil T drawn as paths, so it stays crisp at 24 and 32px. */
export default function BrandMark({ size = 26 }) {
  return (
    <svg className="brand-mark" viewBox="0 0 32 32" width={size} height={size} aria-hidden="true" focusable="false">
      <rect x="1.75" y="1.75" width="28.5" height="28.5" rx="8" fill="none" stroke="currentColor" strokeWidth="1.75" />
      <path d="M9 10h14M16 14.2V23" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="butt" />
    </svg>
  );
}
