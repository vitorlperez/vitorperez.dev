# Regras do piloto — Space Portifolio
1. Fluxo: `scout-perfil` ∥ `scout-referencias` → `diretor-criativo` → usuário APROVA `direcao.md` → esteiras de build (`redator`, `builder-front`) → `revisor-visual` + `reviewer` → `verificador-vercel` → usuário autoriza deploy.
2. Nenhum fato fora de `docs/pesquisa/perfil.md`. Lacuna → pergunte ao usuário.
3. Nenhuma esteira de build antes da direção aprovada pelo usuário.
4. Cada esteira é dona de arquivos/pastas exclusivos (definidos em direcao.md); diga no briefing o que NÃO tocar. Arquivos compartilhados (layout raiz, tema, `content/`, package.json) têm um único dono por vez.
5. A primeira esteira de build é sempre o scaffold (Next.js + Tailwind v4 + tokens + layout) — as demais só depois dela aceita.
6. Esteira só é aceita com: build exit 0 do builder + APROVADO do `revisor-visual` + revisão de código do `reviewer`.
7. Todo briefing de build/revisão aponta `.herdr/roles/_vercel.md`. Deploy, push, criação de projeto Vercel ou serviço externo: só com autorização explícita do usuário na sessão.
8. Até 2 builders em paralelo (+1 worker leve). Demos pesadas (3D/WebGL) = esteira própria.
9. Relatórios e artefatos de trabalho vão em `docs/pesquisa/` (nunca em `.herdr/`: o modo auto bloqueia escrita lá). Papéis que só pesquisam mas precisam gravar relatório são readonly=false com limite de escrita no briefing.
10. Worker readonly=true não grava arquivo nenhum (Write desligado e o modo auto nega Bash de escrita): ele entrega o relatório inteiro no corpo do `hh done`, e o piloto copia de `.herdr/runs/<nome>.md` para `docs/pesquisa/`.
