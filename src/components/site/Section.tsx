import type { ReactNode } from "react";
import { Reveal, RevealText } from "@/components/motion/Reveal";

export function Section({ children, className = "", id }: { children: ReactNode; className?: string; id?: string }) {
  return (
    <section id={id} data-chapter={id ? "" : undefined} className={`py-20 sm:py-28 ${className}`}>
      <div className="container-x">{children}</div>
    </section>
  );
}

/** `as="h1"` is for the one heading that names the page; every other heading stays an h2. */
export function SectionHeading({ title, lead, className = "", center = false, as = "h2" }: { title: string; lead?: string; className?: string; center?: boolean; as?: "h1" | "h2" }) {
  return (
    <div className={`${center ? "mx-auto text-center" : ""} max-w-3xl ${className}`}>
      <RevealText as={as} text={title} className="display h-chapter font-semibold text-balance" />
      {lead && (
        <Reveal as="p" delay={200} className={`mt-5 text-base leading-relaxed text-mist-2 sm:text-lg ${center ? "mx-auto max-w-2xl" : "max-w-2xl"}`}>
          {lead}
        </Reveal>
      )}
    </div>
  );
}

/** Small label above a headline: a device name, a chapter number. */
export function Kicker({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <p className={`text-sm font-medium text-beacon ${className}`}>{children}</p>;
}
