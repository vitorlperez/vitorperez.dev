# Arquivio real · origem da cópia

- **Fonte:** `Document-AI/frontend/app/**` no commit **`c2d495af`** (repositório do próprio autor, MIT, © 2026 Vitor Perez).
  Só leitura: nada foi instalado, construído ou alterado lá.
- **O que é:** cópia adaptada das telas **Conversa** e **Biblioteca** do produto, no tema escuro real, rodando
  100% no navegador. Não há API nem LLM: as respostas vêm do motor `lib/ask` (via `model.ts`) e dos 8 documentos
  fictícios de `content/demos/arquivio/{pt,en}.ts`; os rótulos da UI vêm de `content/demos/arquivio/ui-{pt,en}.ts`.
- **Estilo:** `arquivio-real.module.css`. Os tokens `--arq-*` são os do tema escuro real (`globals.css`, `.dark`), e
  toda classe real fica sob `.root :global(.x)`. Nada vaza para `app/globals.css`.
- **Sem dependência nova:** usa só `react` e `lucide-react`, que já existiam. O Framer Motion foi trocado por
  classes `mo-*` com CSS, como na UI real.

## Arquivo a arquivo

| Cópia (`real/`) | Origem em `frontend/app/` | O que mudou |
|---|---|---|
| `Shell.tsx` | `product/shell.tsx`, `brand.tsx` | Ficam a marca, o seletor de organização (só visual) e as abas Conversa/Biblioteca com o indicador deslizante. Saem Integrações, Equipe, Desenvolvedor, e-mail, tema e sair. Entram o selo "Dados fictícios" e "Nova conversa" no cabeçalho (janela ≥ 36rem; só ícone abaixo de 44rem) |
| `Conversation.tsx` | `product/chat-workspace.tsx` (`ConversationLibraryWorkspace`, `AssistantAnswer`) | Ficam log, bolha do usuário, artigo do Arquivio, estados pendente e vazio e as sugestões. Saem o painel de biblioteca lateral, a busca de arquivos e o histórico. O status "lendo fontes" só aparece para resposta nova |
| `Sources.tsx` | `chat-workspace.tsx` (`SourceDocuments`, `SourceDocumentRow`) | Ficam "Fontes", a numeração, "Ver mais" e o destaque de `[N]`. Saem "Abrir original", os selos de Espaço e "Abrir na biblioteca" |
| `Reader.tsx` | `file-viewer.tsx` (`FileViewerPanel`, `TextTab`, `EvidenceTab`) | Coluna fixa `minmax(17rem, 44%)` sem redimensionador. Com a janela < 56rem vira folha dentro da janela, e a conversa por baixo fica `visibility: hidden`. Só o trecho citado leva `<mark>` |
| `SourceReading.tsx` | `source-reading.tsx` | Ícone `FileText` genérico no lugar dos logos de provedor |
| `AnswerMarkdown.tsx` | `answer-markdown.tsx` | Saem o download CSV e os cartões de arquivo recolhíveis. Tabela, passos e campos viram lista ou destaque |
| `answer-blocks.ts` | `answer-blocks.ts` | Quase literal. O marcador aceita também `(source n)` em EN. Sai `answerWithSources`. Ganha guardas para `noUncheckedIndexedAccess` |
| `answer-reveal.ts` | `answer-reveal-logic.ts`, `answer-reveal.tsx` | Quase literal: revelação palavra a palavra em pontos de corte seguros. Sai a retenção de linha de tabela (a demo não tem tabelas) e `revealDurationMs` deixa de ser exportada |
| `chat-ui.tsx` | `ui/chat.tsx`, `ui/use-reduced-motion.ts`, `ui/skeleton.tsx`, `ui/loading.tsx` | Literal no essencial |
| `highlight.ts` | `file-viewer-logic.ts` | Só `HIGHLIGHT_MS`, `nextHighlight`, `isHighlighted`, `citationTarget` e `splitHighlight` |
| `Library.tsx` | `product/library-grid.tsx`, `library-screen.tsx`, `library-indexing-badge.tsx` | Ficam lista/grade, busca por nome e o selo "Indexado". Saem a árvore de ferramentas, Sincronizações e upload. Clicar num arquivo volta para a Conversa com "Sobre X: " no composer |
| `library-logic.ts` | `library-view-logic.ts` | `fileKind` e `matchesName` |
| `Composer.tsx` | `mention-composer.tsx`, `question-scope.tsx`, `<form>` do composer | Sai o popover de @menção. O escopo "Ferramentas · Todas" fica só visual (desabilitado). Sai a dica abaixo da caixa |
| `model.ts` | (novo) | Ponte entre o motor (`../engine.ts`) e o formato `{text, sources}` da UI real. "Sobre X: " restringe ao arquivo X. Sem imports de valor (o motor entra por parâmetro), testado em `../engine.test.mjs` |
| `arquivio-real.module.css` | `globals.css` (tema `.dark` e regras das telas acima) | Só as regras usadas, escopadas. Tem desligamento total para `prefers-reduced-motion` |

## Desvios deliberados

1. O marcador de citação `(fonte n)` foi estendido para `(source n)`, para a versão EN.
2. "Nova conversa" sobe para o cabeçalho a partir de 768px, e a dica do composer sai. O estado inicial precisa
   caber na janela de 600px.
3. Uma resposta restaurada (a do estado inicial) não mostra "lendo fontes"; uma pergunta nova mostra.
4. No leitor, o trecho é destacado com o `.fv-chunk.is-cited` + `<mark>` reais, não com itálico Georgia.
5. A pergunta de férias cita também o Manual de onboarding, para FONTES mostrar duas linhas (a direção pede [1] e [2]).
6. Não há logo de Drive, Notion, OneDrive nem ClickUp. Os provedores aparecem só como rótulo de texto (`citation-tool`).
7. No celular a demo não monta sozinha: só pelo botão. No desktop monta ao chegar perto da seção.
8. Os cortes do layout seguem a largura da JANELA da demo, não a da tela (`container: arq`):
   - ≥ 56rem: leitor ao lado;
   - < 56rem: leitor em folha e sem leitor de início;
   - < 36rem: barra do chat do celular.

   O cabeçalho não usa faixa fixa: `useHeaderFit` (Shell.tsx) mede o conteúdo real e recolhe em degraus
   (chip da organização → "Nova conversa" só ícone → abas só ícone → abas fora do centro → marca só ícone)
   até nada encostar.

   No real os cortes são por viewport, porque lá a UI ocupa a tela inteira.
9. Os alvos de toque têm no mínimo 44px: marca, abas só com ícone, linhas de fonte e botão da barra do chat.
   As citações `[n]` ganham uma área de toque estendida.

## Ressincronizar

Compare `git -C ../Document-AI diff c2d495af..HEAD -- frontend/app/{product,file-viewer.tsx,source-reading.tsx,answer-*.ts*}`
com a tabela acima. Depois atualize o cabeçalho `@ <commit>` de cada arquivo e este documento.
