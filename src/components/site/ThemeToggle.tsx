"use client";

import { setTheme } from "@/lib/theme";

/**
 * Switches between the light and dark themes and remembers the choice.
 * Both icons are in the markup and CSS shows the right one, so the button
 * is correct before React loads.
 */
export function ThemeToggle({ className = "" }: { className?: string }) {
  return (
    <button
      type="button"
      className={`theme-toggle ${className}`}
      aria-label="Switch between light and dark theme"
      title="Light or dark"
      onClick={() => setTheme(document.documentElement.dataset.theme === "light" ? "dark" : "light")}
    >
      <svg className="to-dark size-[1.125rem]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden>
        <path d="M21 12.8A8.5 8.5 0 1 1 11.2 3a6.6 6.6 0 0 0 9.8 9.8Z" strokeLinejoin="round" />
      </svg>
      <svg className="to-light size-[1.125rem]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden>
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8" />
      </svg>
    </button>
  );
}
