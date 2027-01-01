import { Logo } from "@/components/site/Logo";

/**
 * The opening, once per visit and only on the home page: the mark draws itself across
 * a pale sky, glows, and the sky clears to the night page. No words. It is plain
 * markup; the head script in lib/theme-script.ts shows it and times it.
 */
export function Intro() {
  return (
    <div className="intro" aria-hidden>
      <div className="intro-sky" />
      <div className="intro-mark">
        <Logo className="" bold={false} accent="#12a0b8" />
      </div>
      <button type="button" id="intro-skip" className="intro-skip" tabIndex={-1}>
        Skip intro
      </button>
    </div>
  );
}
