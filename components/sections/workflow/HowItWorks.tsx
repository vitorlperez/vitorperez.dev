import { Chip } from "@/components/ui/Chip";
import { Disclosure } from "@/components/ui/Disclosure";
import type { SiteDict } from "@/content/site/types";
import { LinkP2 } from "../curiosities/LinkP2";
import { RuleHeading } from "./ledger";

type How = NonNullable<SiteDict["workflow"]["how"]>;

/**
 * "O que há por trás" (#fluxo-como, direcao-v3-herdr.md §2.3). Server component, 0 JS: 2 parágrafos
 * (o que eram o lead do Harness e o corpo do modal "Como funciona o hh"), os 8 papéis num Disclosure
 * fechado (ids em mono: são nomes reais de configuração) e os 2 links.
 */
export function HowItWorks({ how, newTabLabel }: { how: How; newTabLabel: string }) {
  return (
    <div className="mt-14">
      <RuleHeading id="fluxo-como">{how.title}</RuleHeading>
      <div className="measure mt-4 space-y-4 text-base text-papel-300">
        {how.body.map((p) => (
          <p key={p}>{p}</p>
        ))}
      </div>

      <Disclosure summary={how.roles.label} className="mt-6" summaryClassName="-mx-2 px-2">
        <p className="measure text-base text-papel-400">{how.roles.note}</p>
        <dl className="mt-3 grid border-b border-linha-700 sm:grid-cols-2 sm:gap-x-8">
          {how.roles.list.map((r) => (
            <div key={r.id} className="border-t border-linha-700 py-3">
              <dt className="flex items-baseline gap-3">
                <code className="font-mono text-sm font-medium text-papel-50">{r.id}</code>
                <span className="text-sm text-papel-300">{r.model}</span>
              </dt>
              <dd className="mt-1 text-papel-300">{r.does}</dd>
              {r.skills.length ? (
                <dd className="mt-2">
                  <ul className="flex flex-wrap gap-1.5">
                    {r.skills.map((s) => (
                      <li key={s}>
                        <Chip className="font-mono text-xs">{s}</Chip>
                      </li>
                    ))}
                  </ul>
                </dd>
              ) : null}
            </div>
          ))}
        </dl>
      </Disclosure>

      {how.links.length ? (
        <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2">
          {how.links.map((l) => (
            <li key={l.href}>
              <LinkP2 href={l.href} newTabLabel={newTabLabel}>
                {l.label}
              </LinkP2>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
