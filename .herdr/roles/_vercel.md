# Restrições de deploy (Vercel Hobby, gratuito) — valem para todos os papéis
- Next.js (App Router) com saída estática sempre que possível: páginas SSG/`output: 'export'` ou rotas estáticas. Sem SSR por request, sem ISR agressivo, sem Edge Middleware pesado.
- Sem backend próprio, banco, cron ou serverless functions por padrão. Formulário de contato = mailto/link ou serviço gratuito externo (só com OK do usuário). Uma função só com justificativa no plano.
- Imagens: arquivos locais otimizados (AVIF/WebP, ≤ 300 KB cada, dimensões reais). Não depender da otimização de imagem da Vercel (cota limitada): `images.unoptimized: true` ou imagens já otimizadas no build.
- Vídeo: nunca hospedar vídeo grande no repo/Vercel. ≤ 4 MB por clipe (webm/mp4 h264, mudo, poster) ou embed externo (YouTube/Vimeo) carregado sob demanda.
- Orçamento (revisto 2026-12-03 após medir Next 16.5, baseline 137 KB gz): First Load JS por rota ≤ 185 KB gz, contando também chunks baixados no mount (ex.: features do LazyMotion); teto duro 200. Medir excluindo scripts `noModule`. Framer Motion fora do caminho inicial: só dentro de ilhas carregadas por `next/dynamic` (demos, sheet mobile), cada uma com seu `LazyMotion`; hero/ledger/copiar com CSS + timers; Three.js/WebGL e demos pesadas sempre via `dynamic(() => import(...), { ssr: false })` + lazy ao entrar na viewport.
- Fontes via `next/font` (self-host), no máx. 2 famílias.
- Nada de segredos no repo; variáveis só `NEXT_PUBLIC_*` não sensíveis. Sem APIs pagas.
- Deploy/push/criar projeto na Vercel: só com autorização explícita do usuário.
- Orçamento por demo (decisão do piloto, 2026-12-03): código próprio da demo ≤ 40 KB gz; total baixado ao abrir (próprio + Framer compartilhado) ≤ 50 KB gz. Use `features="animation"` (domAnimation); `domMax`/`layout`/`layoutId` só com justificativa de que não há alternativa em CSS — decoração (sublinhado de aba, destaque de passo, reordenação) se faz com CSS transform/transition.
