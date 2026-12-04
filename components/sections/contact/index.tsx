import { ArrowUpRight, Mail, MessageCircle } from "lucide-react";
import type { CSSProperties } from "react";
import { buttonClasses } from "@/components/ui/Button";
import { CopyButton } from "@/components/ui/CopyButton";
import { cx } from "@/components/ui/cx";
import { Disclosure } from "@/components/ui/Disclosure";
import { LinkOut } from "@/components/ui/LinkOut";
import type { LinkItem, SectionProps } from "@/content/site/types";
import { getUiStrings } from "@/lib/i18n/ui";

/**
 * Sobre + Contato (direcao.md §5.5, esteira E10). Server component: só os dois CopyButton são
 * ilha cliente. O e-mail é o único CTA ocre da tela (§2.1); WhatsApp é secundário; LinkedIn e
 * GitHub são links de texto. Sem formulário (_vercel.md).
 * V5 (direcao-v2 §3.2): à vista, 1 frase sobre ele; o resto de "sobre" em "Ver mais sobre mim".
 */

const isMail = (l: LinkItem) => l.href.startsWith("mailto:");
const isWhatsApp = (l: LinkItem) => {
  try {
    return new URL(l.href).hostname === "wa.me";
  } catch {
    return false;
  }
};

// C3: pop 240ms ao copiar. Keyframe `pop` e `--ease-spring` chegam com o E12 (inerte até lá); RM sem pop.
const pop = "motion-safe:data-[state=copied]:animate-[pop_var(--duration-ui)_var(--ease-spring)]";

export default async function ContactSection({ dict, lang }: SectionProps) {
  const { contact } = dict;
  const ui = getUiStrings(lang);
  const mail = contact.links.find(isMail);
  const whatsapp = contact.links.find(isWhatsApp);
  const others = contact.links.filter((l) => l !== mail && l !== whatsapp);
  const words = contact.closing.split(/\s+/).filter(Boolean);

  return (
    <section id="contato" aria-labelledby="contato-titulo" className="section-y">
      <div className="max-w-column">
        <h2
          id="contato-titulo"
          className="text-3xl font-bold text-balance [font-stretch:90%] [font-variation-settings:'opsz'_96]"
        >
          {contact.title}
        </h2>
        <div className="measure mt-6 space-y-4 text-md text-pretty text-papel-300">
          {contact.about.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>
        {contact.more?.body?.length ? (
          <Disclosure summary={contact.more.label} className="mt-4">
            <div className="measure space-y-4 text-md text-pretty text-papel-300">
              {contact.more.body.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
          </Disclosure>
        ) : null}
      </div>

      <div
        data-spotlight=""
        className="relative mt-12 max-w-demo rounded-window border border-linha-700 bg-rio-900 p-6 md:p-10"
      >
        {/* C1: palavra a palavra quando o runtime do E12 existir; o texto lido é o da frase inteira. */}
        <p className="max-w-[30ch] text-2xl font-semibold text-balance text-papel-50 [font-stretch:92%]">
          {words.map((w, i) => (
            <span key={`${w}-${i}`}>
              <span data-reveal="line" className="inline-block" style={{ "--i": i } as CSSProperties}>
                {w}
              </span>
              {i < words.length - 1 ? " " : null}
            </span>
          ))}
        </p>

        {mail || whatsapp ? (
          <div className="mt-8 flex flex-wrap gap-3">
            {mail ? (
              <a
                href={mail.href}
                aria-label={mail.ariaLabel}
                data-magnetic=""
                className={buttonClasses("primary", "md", "px-5")}
              >
                <Mail aria-hidden="true" strokeWidth={1.75} className="size-4 shrink-0" />
                {mail.label}
              </a>
            ) : null}
            {whatsapp ? (
              <a
                href={whatsapp.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={whatsapp.ariaLabel ? `${whatsapp.ariaLabel} ${ui.opensNewTab}` : undefined}
                data-magnetic=""
                className={buttonClasses("secondary", "md", "px-5")}
              >
                <MessageCircle aria-hidden="true" strokeWidth={1.75} className="size-4 shrink-0" />
                {whatsapp.label}
                <ArrowUpRight aria-hidden="true" strokeWidth={1.75} className="size-4 shrink-0" />
                {whatsapp.ariaLabel ? null : <span className="sr-only"> {ui.opensNewTab}</span>}
              </a>
            ) : null}
          </div>
        ) : null}

        <div className="mt-8 grid gap-6 border-t border-linha-700 pt-6 md:grid-cols-[minmax(0,1fr)_auto] md:items-center md:gap-x-8">
          <div className="flex min-w-0 flex-wrap items-center gap-x-4 gap-y-2">
            {/* Endereço é texto de máquina literal: mono permitido (§2.2). */}
            <span className="min-w-0 font-mono text-sm break-all text-papel-300 select-all">{contact.email}</span>
            <CopyButton
              value={contact.email}
              label={contact.copyEmail}
              copiedLabel={contact.copiedEmail ?? contact.copied}
              failedLabel={ui.copyFailed}
              variant="secondary"
              size="sm"
              className={pop}
            />
          </div>
          <CopyButton
            value={contact.profileMarkdown}
            label={contact.copyProfile}
            copiedLabel={contact.copiedProfile ?? contact.copied}
            failedLabel={ui.copyFailed}
            variant="secondary"
            size="sm"
            className={cx("justify-self-start", pop)}
          />

          {others.length ? (
            <ul className="flex flex-wrap gap-x-6 md:col-span-2">
              {others.map((l) => (
                <li key={l.href}>
                  <LinkOut
                    href={l.href}
                    newTabLabel={ui.opensNewTab}
                    aria-label={l.ariaLabel ? `${l.ariaLabel} ${ui.opensNewTab}` : undefined}
                    className="min-h-11"
                  >
                    {l.label}
                  </LinkOut>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      </div>
    </section>
  );
}
