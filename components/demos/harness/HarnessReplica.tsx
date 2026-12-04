import type { Lang } from "@/lib/i18n/config";

/** STUB do contrato E10c ⇄ E10d (§7). A réplica real chega no commit seguinte da E10d. */
export function HarnessReplica({ title }: { lang: Lang; title: string }) {
  return <div aria-label={title} />;
}

/** STUB do contrato E10c ⇄ E10d (§7). */
export function HarnessCaption({}: { lang: Lang }) {
  return null;
}
