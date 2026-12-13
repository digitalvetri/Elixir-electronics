import { useId } from "react";
import { LOGO_PATH } from "./logo-path";

/**
 * The Elixir Electronics mark: an E drawn as one line, with a camera at the top
 * and a circuit node on the middle bar. The line takes the text colour; the
 * accent runs along the two inner strokes as in the original artwork.
 * `bold` thickens the line so the mark stays legible at header and icon sizes.
 */
export function Logo({ className = "h-8 w-auto", accent = "var(--color-logo-accent, #12a0b8)", bold = true }: { className?: string; accent?: string; bold?: boolean }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  return (
    <svg viewBox="-10 -10 765 839" className={className} aria-hidden fill="none">
      <defs>
        <linearGradient id={`${id}a`} gradientUnits="userSpaceOnUse" x1="162" y1="0" x2="512" y2="0">
          <stop offset="0" stopColor="currentColor" />
          <stop offset="0.6" stopColor={accent} />
          <stop offset="0.92" stopColor={accent} />
          <stop offset="1" stopColor="currentColor" />
        </linearGradient>
        <linearGradient id={`${id}b`} gradientUnits="userSpaceOnUse" x1="202" y1="0" x2="402" y2="0">
          <stop offset="0" stopColor="currentColor" />
          <stop offset="1" stopColor={accent} />
        </linearGradient>
        <clipPath id={`${id}ca`}>
          <rect x="152" y="100" width="365" height="80" />
        </clipPath>
        <clipPath id={`${id}cb`}>
          <rect x="192" y="350" width="360" height="150" />
        </clipPath>
        <path id={`${id}p`} d={LOGO_PATH} />
      </defs>
      <use href={`#${id}p`} fill="currentColor" stroke={bold ? "currentColor" : undefined} strokeWidth={bold ? 12 : undefined} strokeLinejoin="round" />
      <use href={`#${id}p`} fill={`url(#${id}a)`} stroke={bold ? `url(#${id}a)` : undefined} strokeWidth={bold ? 12 : undefined} strokeLinejoin="round" clipPath={`url(#${id}ca)`} />
      <use href={`#${id}p`} fill={`url(#${id}b)`} stroke={bold ? `url(#${id}b)` : undefined} strokeWidth={bold ? 12 : undefined} strokeLinejoin="round" clipPath={`url(#${id}cb)`} />
    </svg>
  );
}
