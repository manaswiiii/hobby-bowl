/** The wooden bowl with colored paper chits, as in the prototype. */
export function BowlSvg({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 280 150" aria-hidden="true" className={className}>
      <ellipse cx="140" cy="22" rx="132" ry="20" fill="var(--color-bowl-rim)" />
      <rect x="70" y="8" width="26" height="22" rx="3" fill="var(--color-quick)" transform="rotate(-12 83 19)" />
      <rect x="112" y="4" width="26" height="22" rx="3" fill="var(--color-medium)" transform="rotate(8 125 15)" />
      <rect x="150" y="6" width="26" height="22" rx="3" fill="var(--color-big)" transform="rotate(-6 163 17)" />
      <rect x="186" y="10" width="26" height="22" rx="3" fill="var(--color-wild)" transform="rotate(14 199 21)" />
      <rect x="96" y="14" width="22" height="18" rx="3" fill="var(--color-card)" transform="rotate(20 107 23)" />
      <path d="M8 22 Q 20 140 140 146 Q 260 140 272 22 Q 140 50 8 22 Z" fill="var(--color-bowl)" />
      <path d="M30 60 Q 140 82 250 60" stroke="#e7b98f" strokeWidth="5" fill="none" strokeLinecap="round" opacity=".7" />
    </svg>
  );
}
