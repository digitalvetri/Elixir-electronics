import type { ReactNode } from "react";
import { assetPath } from "@/lib/asset";

/**
 * One idea per screen: words on one side, its subject on a glowing disc on the
 * other. `flip` puts the subject on the left. The scroll moves all three.
 */
export function Chapter({
  id,
  label,
  flip = false,
  first = false,
  aura = "dawn",
  image,
  imageSize,
  art,
  children,
}: {
  id: string;
  /** Name shown in the chapter dots. */
  label: string;
  flip?: boolean;
  first?: boolean;
  aura?: "dawn" | "ember";
  image?: string;
  imageSize?: [number, number];
  /** A custom subject instead of a photo. */
  art?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section id={id} data-dot={label} className={`chapter ${flip ? "flip" : ""} ${first ? "first" : ""}`}>
      <div className="container-x split">
        <div className="copy">{children}</div>
        <div className="slot" data-aura={aura} aria-hidden>
          <div className="aura" />
          <div className="art">
            {art ??
              (image && (
                // eslint-disable-next-line @next/next/no-img-element -- static export; base path handled by assetPath
                <img src={assetPath(image)} width={imageSize?.[0]} height={imageSize?.[1]} alt="" loading={first ? "eager" : "lazy"} decoding="async" draggable={false} />
              ))}
          </div>
        </div>
      </div>
    </section>
  );
}
