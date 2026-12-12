import type { CSSProperties } from "react";
import { ScrollScene } from "@/components/motion/ScrollScene";
import { Kicker } from "./Section";

/** A pinned sentence whose words light up one by one as the page scrolls. */
export function Statement({ id, kicker, text }: { id?: string; kicker: string; text: string }) {
  const words = text.split(" ");
  return (
    <ScrollScene as="section" id={id} mode="pin" className="relative h-[230vh] border-t border-line">
      <div className="sticky top-0 flex h-[100svh] items-center">
        <div className="container-x">
          <Kicker>{kicker}</Kicker>
          <p className="display h-chapter mt-6 max-w-5xl font-semibold text-white" style={{ "--n": words.length } as CSSProperties}>
            {words.map((w, i) => (
              <span key={i} className="lit-word" style={{ "--i": i } as CSSProperties}>
                {w}
                {i < words.length - 1 ? " " : ""}
              </span>
            ))}
          </p>
        </div>
      </div>
    </ScrollScene>
  );
}
