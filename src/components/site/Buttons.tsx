import Link from "next/link";
import type { ReactNode } from "react";

const base =
  "group/btn relative inline-flex h-11 items-center justify-center gap-2 overflow-hidden rounded-full px-5 text-sm font-medium transition-[color,background-color,border-color,transform] duration-300";
const styles = {
  beacon: "bg-beacon text-onbeacon hover:bg-beacon-deep active:scale-[0.98]",
  navy: "border border-line-strong bg-ink-2 text-mist hover:border-mist active:scale-[0.98]",
  ghost: "border border-line-strong text-mist hover:border-white hover:bg-white/5",
  ghostDark: "border border-line-strong text-mist hover:border-white hover:bg-white/5",
  link: "h-auto rounded-none px-0 text-mist underline-offset-4 hover:underline",
} as const;

export function Button({
  href,
  children,
  variant = "beacon",
  className = "",
  external = false,
}: {
  href: string;
  children: ReactNode;
  variant?: keyof typeof styles;
  className?: string;
  external?: boolean;
}) {
  const cls = `${base} ${styles[variant]} ${className}`;
  if (external) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={cls}>
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className={cls}>
      {children}
    </Link>
  );
}

export function WhatsAppIcon({ className = "size-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className={className} fill="currentColor">
      <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 1.8a8.2 8.2 0 1 1-4.2 15.3l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 0 1 12 3.8Zm-3.3 4.4c-.2 0-.5 0-.7.3-.3.3-1 1-1 2.4s1 2.8 1.2 3c.1.2 2 3.2 5 4.4 2.5 1 3 .8 3.5.7.6-.1 1.8-.7 2-1.4.3-.7.3-1.3.2-1.4l-1.7-.8c-.2-.1-.4-.2-.6.1l-.8 1c-.2.2-.3.2-.6.1-.3-.2-1.3-.5-2.4-1.5-.9-.8-1.5-1.8-1.7-2.1-.2-.3 0-.5.1-.6l.5-.6.3-.5v-.5l-.7-1.8c-.2-.5-.4-.4-.6-.4Z" />
    </svg>
  );
}

/** Small circular "open" affordance used on tiles. */
export function PlusDot({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex size-9 items-center justify-center rounded-full border border-line-strong bg-ink/60 text-mist backdrop-blur transition-colors group-hover:border-beacon group-hover:bg-beacon group-hover:text-onbeacon ${className}`} aria-hidden>
      <svg viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.6">
        <path d="M8 3v10M3 8h10" />
      </svg>
    </span>
  );
}
