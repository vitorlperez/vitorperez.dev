import type { SiteDict } from "@/content/site/types";

export function Footer({ dict }: { dict: SiteDict }) {
  return (
    <footer className="mt-16 flex max-w-column flex-col gap-1 border-t border-linha-700 py-10 text-sm text-papel-400 sm:flex-row sm:justify-between sm:gap-6">
      <p>{dict.footer.copyright}</p>
      <p>{dict.footer.builtWith}</p>
    </footer>
  );
}
