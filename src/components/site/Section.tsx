import type { ReactNode } from "react";

export function Section({ children, className = "", id }: { children: ReactNode; className?: string; id?: string }) {
  return (
    <section id={id} className={`py-20 sm:py-28 ${className}`}>
      <div className="container-x">{children}</div>
    </section>
  );
}

export function SectionHeading({ title, lead, className = "" }: { title: string; lead?: string; className?: string }) {
  return (
    <div className={`max-w-2xl ${className}`}>
      <h2 className="display text-3xl font-semibold sm:text-4xl lg:text-[44px]">{title}</h2>
      {lead && <p className="mt-4 text-base leading-relaxed text-steel sm:text-lg">{lead}</p>}
    </div>
  );
}
