import { techIconSlug } from "@/lib/tech-icons";
import { tech } from "@/lib/media-hashes";
import { mediaUrl } from "@/lib/media";
import { cx } from "./cx";

const SPRITE = mediaUrl(tech, "/media/tech/tech.svg");

/**
 * Ícone decorativo de uma tecnologia (direcao-v6-icones-tecnologia.md §a): 1em, cor do texto (currentColor), antes do nome.
 * `name` é o nome exibido ("Python"); sem ícone decidido, não renderiza nada. O nome continua sempre em texto ao lado.
 * Puro (sem hooks nem "use client"): serve em Server e Client Components. O sprite é um arquivo estático em cache.
 */
export function TechIcon({ name, className }: { name: string; className?: string }) {
  const slug = techIconSlug(name);
  if (!slug) return null;
  return (
    <svg aria-hidden="true" focusable="false" fill="currentColor" className={cx("block size-[1em] shrink-0", className)}>
      <use href={`${SPRITE}#${slug}`} />
    </svg>
  );
}
