import { Chip } from "@/components/ui/Chip";
import { Disclosure } from "@/components/ui/Disclosure";
import type { HerdrCasePage } from "@/content/site/types";

type RolesText = HerdrCasePage["setup"]["roles"];

/**
 * Os 8 papéis do repositório público (antes em "O que há por trás" da home, direcao-v3-herdr.md
 * §2.3; agora dentro de "Copie o meu setup", bloco 10 da v5). Server component, 0 JS: Disclosure
 * fechado, ids em mono (são nomes reais de configuração).
 */
export function Roles({ roles }: { roles: RolesText }) {
  return (
    <Disclosure summary={roles.label} className="mt-6" summaryClassName="-mx-2 px-2">
      <p className="measure text-base text-papel-400">{roles.note}</p>
      <dl className="mt-3 grid border-b border-linha-700 sm:grid-cols-2 sm:gap-x-8">
        {roles.list.map((r) => (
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
  );
}
