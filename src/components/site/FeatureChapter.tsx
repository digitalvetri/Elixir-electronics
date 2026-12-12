import Link from "next/link";
import { CountUp } from "@/components/motion/CountUp";
import { Reveal, RevealText } from "@/components/motion/Reveal";
import { LazyProductViewer } from "@/components/three/lazy";
import type { DeviceModel } from "@/data/catalog";
import { Kicker } from "./Section";

export interface Stat {
  /** Numeric value counts up; text is shown as is. */
  value?: number;
  text?: string;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  label: string;
}

interface Props {
  id: string;
  number: number;
  kicker: string;
  title: string;
  lead: string;
  second: string;
  stats: Stat[];
  model: DeviceModel;
  product: { name: string; href: string };
  flip?: boolean;
}

/**
 * One chapter of the product theatre: the 3D viewer stays pinned while the
 * copy and its stat callouts scroll past.
 */
export function FeatureChapter({ id, number, kicker, title, lead, second, stats, model, product, flip = false }: Props) {
  return (
    <section id={id} data-chapter="" className="relative border-t border-line">
      <div className="container-x grid gap-8 py-16 lg:grid-cols-12 lg:gap-14 lg:py-0">
        <div className={`lg:col-span-7 ${flip ? "lg:order-2" : ""}`}>
          <div className="relative h-[62vw] max-h-[520px] overflow-hidden rounded-2xl border border-line bg-ink-2 lg:sticky lg:top-32 lg:h-[calc(100vh-10rem)] lg:max-h-none">
            <div className="absolute inset-0 bg-[radial-gradient(55%_45%_at_50%_42%,rgba(255,255,255,0.08),transparent_70%)]" aria-hidden />
            <LazyProductViewer model={model} className="absolute inset-0" />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between p-4 sm:p-5">
              <span className="rounded-full bg-ink/70 px-3 py-1 text-xs text-mist-2 backdrop-blur">{product.name}</span>
              <span className="hidden rounded-full bg-ink/70 px-3 py-1 text-xs text-mist-2 backdrop-blur sm:inline">Drag to turn</span>
            </div>
          </div>
        </div>
        <div className={`flex flex-col justify-center lg:col-span-5 lg:min-h-screen lg:py-24 ${flip ? "lg:order-1" : ""}`}>
          <Reveal>
            <Kicker>
              <span className="mr-2 tabular-nums text-mist-2">{String(number).padStart(2, "0")}</span>
              {kicker}
            </Kicker>
          </Reveal>
          <RevealText as="h2" text={title} className="display h-chapter mt-4 font-semibold text-balance" delay={80} />
          <Reveal as="p" delay={260} className="mt-6 max-w-md text-base leading-relaxed text-mist-2 sm:text-lg">
            {lead}
          </Reveal>
          <dl className="mt-10 grid grid-cols-3 gap-4 border-t border-line pt-8">
            {stats.map((s, i) => (
              <Reveal key={s.label} delay={120 + i * 110} className="min-w-0">
                <dd className="display h-stat font-semibold text-white">
                  {s.value !== undefined ? <CountUp to={s.value} decimals={s.decimals} prefix={s.prefix} suffix={s.suffix} /> : s.text}
                </dd>
                <dt className="mt-2 text-xs leading-snug text-mist-2 sm:text-sm">{s.label}</dt>
              </Reveal>
            ))}
          </dl>
          <Reveal as="p" delay={160} className="mt-10 max-w-md text-[15px] leading-relaxed text-mist-2">
            {second}
          </Reveal>
          <Reveal delay={240} className="mt-7">
            <Link href={product.href} className="group inline-flex items-center gap-3 text-sm font-medium text-white">
              <span className="inline-block size-1.5 rounded-full bg-beacon transition-transform group-hover:scale-150" aria-hidden />
              See the {product.name}
            </Link>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
