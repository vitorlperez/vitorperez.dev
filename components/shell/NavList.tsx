import type { SiteDict } from "@/content/site/types";
import { cx } from "@/components/ui/cx";

/**
 * Lista do índice. O item ativo (aria-current="location", posto pelo scrollspy) ganha o traço
 * ocre — o mesmo sublinhado que marca a seção citada pela caixa de pergunta (§3).
 */
export function NavList({ items, onNavigate, className }: {
  items: SiteDict["nav"]["items"];
  onNavigate?: () => void;
  className?: string;
}) {
  return (
    <ul className={cx("flex flex-col", className)}>
      {items.map((item) => (
        <li key={item.id}>
          <a
            href={`#${item.id}`}
            data-spy={item.id}
            onClick={onNavigate}
            className="group flex min-h-11 items-center gap-3 text-papel-400 transition-colors duration-(--duration-micro) ease-standard hover:text-papel-50 aria-[current=location]:text-papel-50"
          >
            <span
              aria-hidden="true"
              className="h-0.5 w-6 origin-left scale-x-50 bg-linha-700 transition-[transform,background-color] duration-(--duration-ui) ease-out-expo group-hover:bg-controle-500 group-aria-[current=location]:scale-x-100 group-aria-[current=location]:bg-barro-400"
            />
            {item.label}
          </a>
        </li>
      ))}
    </ul>
  );
}
