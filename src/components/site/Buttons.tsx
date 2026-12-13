import Link from "next/link";
import type { ReactNode } from "react";

const base =
  "btn group/btn relative inline-flex h-11 items-center justify-center gap-2 overflow-hidden rounded-full px-5 text-sm font-medium";
const styles = {
  beacon: "btn-solid bg-beacon text-onbeacon hover:bg-beacon-deep",
  navy: "btn-solid bg-mist text-ink hover:bg-white",
  ghost: "btn-ghost border border-line-strong text-mist hover:border-white hover:bg-white/5",
  ghostDark: "btn-ghost border border-line-strong text-mist hover:border-white hover:bg-white/5",
  link: "h-auto rounded-none px-0 text-mist underline-offset-4 hover:underline",
} as const;
const solid = (v: keyof typeof styles) => v === "beacon" || v === "navy";

export function Button({
  href,
  children,
  variant = "beacon",
  className = "",
  external = false,
  arrow = false,
}: {
  href: string;
  children: ReactNode;
  variant?: keyof typeof styles;
  className?: string;
  external?: boolean;
  /** Ends the label with an arrow that moves on in the direction of travel. */
  arrow?: boolean;
}) {
  const cls = `${base} ${styles[variant]} ${className}`;
  const body = (
    <>
      <span className="relative z-[1] inline-flex items-center gap-2">{children}</span>
      {arrow && <Arrow />}
    </>
  );
  const magnetic = solid(variant) ? { "data-magnetic": "" } : {};
  if (external) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={cls} {...magnetic}>
        {body}
      </a>
    );
  }
  return (
    <Link href={href} className={cls} {...magnetic}>
      {body}
    </Link>
  );
}

/** An arrow that slides out to the right on hover and returns from the left. */
export function Arrow({ className = "size-4" }: { className?: string }) {
  return (
    <span className={`arrow relative z-[1] inline-flex overflow-hidden ${className}`} aria-hidden>
      <svg viewBox="0 0 16 16" className="arrow-a size-full" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 8h10M9 4l4 4-4 4" />
      </svg>
      <svg viewBox="0 0 16 16" className="arrow-b absolute inset-0 size-full" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 8h10M9 4l4 4-4 4" />
      </svg>
    </span>
  );
}

export function WhatsAppIcon({ className = "size-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className={`ic-wa ${className}`} fill="currentColor">
      <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 1.8a8.2 8.2 0 1 1-4.2 15.3l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 0 1 12 3.8Zm-3.3 4.4c-.2 0-.5 0-.7.3-.3.3-1 1-1 2.4s1 2.8 1.2 3c.1.2 2 3.2 5 4.4 2.5 1 3 .8 3.5.7.6-.1 1.8-.7 2-1.4.3-.7.3-1.3.2-1.4l-1.7-.8c-.2-.1-.4-.2-.6.1l-.8 1c-.2.2-.3.2-.6.1-.3-.2-1.3-.5-2.4-1.5-.9-.8-1.5-1.8-1.7-2.1-.2-.3 0-.5.1-.6l.5-.6.3-.5v-.5l-.7-1.8c-.2-.5-.4-.4-.6-.4Z" />
    </svg>
  );
}

/** Small circular "open" affordance used on tiles. */
export function PlusDot({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex size-9 items-center justify-center rounded-full border border-line-strong bg-ink/60 text-mist backdrop-blur transition-colors group-hover:border-beacon group-hover:bg-beacon group-hover:text-onbeacon ${className}`} aria-hidden>
      <svg viewBox="0 0 16 16" className="ic-plus size-4" fill="none" stroke="currentColor" strokeWidth="1.6">
        <path d="M8 3v10M3 8h10" />
      </svg>
    </span>
  );
}
