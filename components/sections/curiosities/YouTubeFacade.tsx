"use client";

import { useState, type ReactNode } from "react";

/**
 * Fachada do player (V9, _vercel.md: embed externo só sob demanda). Antes do clique é um <button>
 * com a thumb self-hosted (vinda do servidor como children): zero requisição ao YouTube. No clique,
 * troca pelo iframe do youtube-nocookie.com com autoplay, na mesma caixa de proporção (sem CLS), e o
 * foco vai para o player. O nome acessível vem do conteúdo do botão (rótulo + título com lang).
 */
export function YouTubeFacade({
  id,
  frameTitle,
  className,
  children,
}: {
  id: string;
  frameTitle: string;
  className?: string;
  children: ReactNode;
}) {
  const [on, setOn] = useState(false);
  if (on) {
    return (
      <iframe
        ref={(el) => el?.focus()}
        src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&playsinline=1`}
        title={frameTitle}
        allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
        allowFullScreen
        referrerPolicy="strict-origin-when-cross-origin"
        className="absolute inset-0 block size-full border-0"
      />
    );
  }
  return (
    <button type="button" onClick={() => setOn(true)} className={className}>
      {children}
    </button>
  );
}
