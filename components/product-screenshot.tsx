import Image from "next/image";
import type { Screenshot } from "../lib/catalog";

export function ProductScreenshot({ shot, feature = false }: { shot: Screenshot; feature?: boolean }) {
  return <figure className={feature ? "screenshot screenshot-feature" : "screenshot"}>
    <Image
      className="screenshot-image"
      src={shot.src}
      width={shot.width}
      height={shot.height}
      alt={shot.alt}
      preload={feature}
      sizes={feature ? "(min-width: 75rem) 620px, (min-width: 56rem) 54vw, 92vw" : "900px"}
    />
    <figcaption>{shot.caption}</figcaption>
  </figure>;
}
