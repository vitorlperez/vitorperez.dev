"use client";

import { useEffect, useState, type ReactNode } from "react";

/**
 * Fachada do player (V9, _vercel.md: embed externo só sob demanda). A thumb self-hosted chega do
 * servidor como children: zero requisição ao YouTube antes do clique.
 * - Sem JS / antes de hidratar: é um <a> para o vídeo no YouTube (nova aba), com o nome
 *   "Ver no YouTube: …" — o alvo grande nunca fica inerte (r2, aviso do revisor de código).
 * - Hidratado: vira <button> "Reproduzir: …". No clique troca pelo iframe do youtube-nocookie.com
 *   com autoplay, na mesma caixa (sem CLS), com o mesmo raio e borda da thumb, e o foco vai ao player.
 */
export function YouTubeFacade({
  id,
  href,
  frameTitle,
  playLabel,
  linkLabel,
  className,
  children,
}: {
  id: string;
  /** URL do vídeo no YouTube (fallback sem JS). */
  href: string;
  frameTitle: string;
  /** Nome acessível (sr-only) do botão hidratado. */
  playLabel: ReactNode;
  /** Nome acessível (sr-only) do link de fallback. */
  linkLabel: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  const [ready, setReady] = useState(false);
  const [on, setOn] = useState(false);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- marca a hidratação (troca o link pelo botão)
  useEffect(() => setReady(true), []);

  if (on) {
    return (
      <iframe
        ref={(el) => el?.focus()}
        src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&playsinline=1`}
        title={frameTitle}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen"
        allowFullScreen
        referrerPolicy="strict-origin-when-cross-origin"
        className="absolute inset-0 block size-full rounded-window border border-linha-700 bg-rio-950"
      />
    );
  }
  if (!ready) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={className}>
        {children}
        {linkLabel}
      </a>
    );
  }
  return (
    <button type="button" onClick={() => setOn(true)} className={className}>
      {children}
      {playLabel}
    </button>
  );
}
