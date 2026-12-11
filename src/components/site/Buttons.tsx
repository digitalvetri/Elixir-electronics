import Link from "next/link";
import type { ReactNode } from "react";

const base = "inline-flex h-11 items-center justify-center gap-2 rounded-md px-5 text-sm font-medium transition-colors";
const styles = {
  beacon: "bg-beacon text-navy hover:bg-beacon-deep",
  navy: "bg-navy text-white hover:bg-navy-soft",
  ghost: "border border-line bg-white text-graphite hover:border-navy",
  ghostDark: "border border-white/25 text-white hover:border-white/60",
  link: "h-auto px-0 text-graphite underline-offset-4 hover:underline",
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
