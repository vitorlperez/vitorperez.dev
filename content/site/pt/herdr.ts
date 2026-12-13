import type { HerdrCasePage } from "../types";

/**
 * Case Herdr, página própria (/pt/herdr). Esteira v5-A1.
 * Fatos só de docs/pesquisa/perfil.md, seção "Herdr + harness multiagente — fatos novos (2026-12-13)"
 * e "Decisões do usuário sobre o case Herdr (2026-12-13)" (vencem). Fontes: CASE (herdr-space) e HARN (REINO® Platform).
 * Os blocos `practice` e `setup` vêm de workflow.herdrCase e workflow.setup, com as correções da direção v5.
 */
const page: HerdrCasePage = {
  meta: {
    title: "Herdr afinado para vários agentes · Vitor Perez",
    description:
      "Configuração e harness sobre o Herdr, open source de terceiros: piloto, papéis, revisão obrigatória, números de 2026-12-13 e dois harnesses lado a lado.",
  },
  back: "← Fluxo com IA",
  title: "Herdr afinado para trabalhar com vários agentes",
  lead: "Como transformei uma instalação local do Herdr, um orquestrador open source de agentes em terminal, num ambiente com piloto, papéis e revisão obrigatória.",
  authorship: {
    label: "Sobre a autoria",
    text: "O Herdr é um projeto open source de terceiros. Não clonei nem alterei o código-fonte dele: o app, a interface e a linha de comando (`hc`, `herdr-app`) são a distribuição oficial. Meu trabalho é o tema “vibe” e tudo o que vem nele, como a conversa limpa e o `hh`, além da configuração e do harness por cima: o conjunto de papéis, regras e comandos que organiza os agentes.",
  },
  dataline: {
    asOf: "Números de 2026-12-13",
    links: [
      { label: "Herdr oficial", href: "https://herdr.dev" },
      { label: "Meu harness no GitHub", href: "https://github.com/vitorlperez/herdr-harness" },
    ],
  },
  toc: {
    label: "Neste case",
    items: [
      { id: "problema", label: "Problema" },
      { id: "fluxo-case", label: "Fluxo" },
      { id: "construido", label: "O que construí" },
      { id: "dois-harnesses", label: "Dois harnesses" },
      { id: "numeros", label: "Números" },
      { id: "aprendizados", label: "Aprendizados" },
      { id: "estado", label: "Estado e pendências" },
      { id: "stack", label: "Do que é feito" },
      { id: "fluxo-caso", label: "Este site" },
      { id: "setup", label: "Copie o meu setup" },
    ],
  },
  problem: {
    id: "problema",
    title: "O problema",
    body: "Com vários agentes de IA em paralelo, o gargalo deixa de ser escrever código e passa a ser coordenar: quem faz o quê, com qual modelo, quem confere, onde está cada tarefa. A instalação padrão tinha uma barra lateral com cinco abas genéricas, terminais crus e nenhum processo contra o agente que diz “pronto” sem prova. Eu queria três coisas.",
    wants: [
      { term: "O papel certo", detail: "Cada atividade vai para o papel e o modelo certos, e não para o mais caro por padrão." },
      { term: "Nada sem prova", detail: "Nada é aceito sem revisão adversarial e evidência." },
      { term: "Uma interface só", detail: "A tela mostra o que importa: agentes, missão, status e código ou diff." },
    ],
  },
  flow: {
    id: "fluxo-case",
    title: "Como um pedido anda",
    lead: "O piloto coordena. Cada worker, o agente que recebe uma tarefa, faz uma parte.",
    figureLabel: "Fluxo de uma mudança de interface: do pedido ao resultado com prova.",
    nodes: {
      user: "Usuário",
      pilot: "Piloto",
      scout: "scout: mapear",
      designer: "designer-ref: spec",
      builder: "ui-builder / herdr-dev",
      reviewer: "reviewer adversarial",
    },
    edges: [
      { from: "user", to: "pilot", label: "missão" },
      { from: "pilot", to: "scout", label: "briefing" },
      { from: "scout", to: "designer" },
      { from: "designer", to: "user", label: "spec" },
      { from: "user", to: "builder", label: "aprova" },
      { from: "builder", to: "reviewer", label: "diff + testes" },
      { from: "reviewer", to: "builder", label: "achados" },
      { from: "reviewer", to: "pilot", label: "APROVADO" },
      { from: "pilot", to: "user", label: "resultado + prova" },
    ],
    steps: [
      "Eu passo a missão ao piloto.",
      "O piloto manda o briefing ao scout, que mapeia o código.",
      "O designer-ref escreve a spec a partir do mapa.",
      "A spec volta para mim.",
      "Eu aprovo, e o ui-builder (ou o herdr-dev) implementa.",
      "O resultado vai ao reviewer adversarial, com o diff e os testes.",
      "O reviewer devolve os achados ao implementador, até não sobrar nenhum.",
      "Com o veredito APROVADO, o piloto recebe o resultado.",
      "O piloto me entrega o resultado com a prova.",
    ],
    after:
      "Cada worker entrega com um único comando, `hh done`: ele grava o relatório e avisa o piloto, que nunca fica consultando em loop. Mudança de interface segue sempre a mesma ordem: mapear, spec aprovada por mim, implementar, revisar, e eu conferir no app.",
  },
  built: {
    id: "construido",
    title: "O que construí por cima",
    lead: "Nove peças: as de interface usam as extensões que o próprio Herdr oferece, e o resto vem do `hh`, um script externo meu.",
    items: [
      { term: "Papéis", detail: "13 papéis declarados em JSON, cada um com provedor, modelo, nível de esforço, permissão de só leitura, skills e quando usar." },
      { term: "Piloto que não executa", detail: "Nomeia a missão, divide o trabalho, delega com briefing fixo (objetivo, superfície, limite, critério de pronto, formato) e só aceita pela evidência." },
      { term: "Revisão adversarial", detail: "Todo trabalho passa por um revisor diferente do autor. A revisão é incremental: só o diff novo e os achados abertos. Antes de cada mudança, um backup datado." },
      { term: "Esteiras", detail: "Uma esteira é uma tarefa com Space (a área de trabalho do Herdr), worktree (cópia isolada do repositório) e branch próprios, em seis etapas com cores no app. O plano trava por hash e só eu aprovo, por botão. Push e PR só com a minha autorização." },
      { term: "Conversa limpa", detail: "Um chat sobre o terminal do piloto, com anexos de imagem e documentos, links que não executam ao clicar, parar em dois cliques e recusa de anexo que parece segredo." },
      { term: "Interface enxuta", detail: "Uma coluna de tripulação com agentes, missão, status e consumo de contexto, e uma bolinha por Space: vermelho precisa de mim, amarelo está rodando, azul terminou e não vi." },
      { term: "Visualizador em abas", detail: "Markdown com Mermaid, código com realce, busca, CSV em tabela editável e edição protegida contra sobrescrever o que um agente gravou." },
      { term: "Avisos", detail: "Sons diferentes para pronto e travado, com volume reduzido em cerca de 10 dB, e notas automáticas ao piloto quando um worker entrega." },
      { term: "Economia de contexto", detail: "Prints reduzidos, rodadas arquivadas, revisão incremental e renovação do piloto, com handoff, quando o contexto passa de cerca de 150 mil." },
    ],
    crewLink: "Ver a coluna de tripulação no print das 15h16",
    shots: {
      conversa: {
        alt: "Conversa limpa do piloto no Herdr: uma pergunta feita no terminal, a mensagem “conversa compactada”, o envio e a resposta.",
        caption: "Conversa limpa: um chat sobre o terminal do piloto.",
      },
      esteira: {
        alt: "Painel de uma esteira com as seis etapas coloridas, de entender a pronto para PR, o aviso “2 parados” e os arquivos da esteira.",
        caption: "Uma esteira carregada: as seis etapas e os arquivos.",
      },
      esteiraPlano: {
        alt: "Painel de uma esteira na etapa plano, com três workers parados (piloto, explorar e plano) e o diff de cinco arquivos.",
        caption: "Etapa plano: o piloto escreve o plano e para até eu aprovar.",
      },
      visualizador: {
        alt: "Visualizador em abas mostrando um documento com diagramas Mermaid, de sequência e de fluxo, já renderizados.",
        caption: "O visualizador renderiza o Mermaid dentro do documento.",
      },
    },
  },
  harnesses: {
    id: "dois-harnesses",
    title: "Um esqueleto, dois harnesses",
    lead: "Uso o mesmo esqueleto em dois lugares: o Space do Herdr, onde configuro a própria ferramenta, e a REINO® Platform, o monorepo de produto da REINO®. O que muda é o tipo de trabalho.",
    caption: "Comparação entre o harness do Space do Herdr e o da REINO® Platform, medido em 2026-12-13.",
    head: { aspect: "Aspecto", space: "Space do Herdr", platform: "REINO® Platform" },
    sameLabel: "Igual nos dois",
    rows: [
      { aspect: "Piloto", same: "Não escreve código e só aceita o trabalho com evidência." },
      { aspect: "Custo", same: "Abre o papel mais barato que resolve." },
      { aspect: "Entrega", same: "Cada worker entrega com `hh done`." },
      { aspect: "Plano", same: "Só uma pessoa aprova, por botão." },
      { aspect: "Revisor", same: "Sempre diferente do autor." },
      { aspect: "Testes", same: "Test swarm: testadores no navegador e caçadores de casos de borda, um achado por arquivo." },
      { aspect: "O repositório", space: "A interface da própria ferramenta, com mods JS e JSON.", platform: "Monorepo de produto: portal do cliente, painel administrativo, app mobile e serviços." },
      { aspect: "Papéis", space: "13: scout, runner, reviewer, designer-ref, ui-builder, architect, herdr-dev…", platform: "21: produto-spec, ux-revisor, planejador, dev-web, dev-rai, dev-mobile, dev-db, qa-testes, avaliador-rai, revisores, testador-web, cacador-borda, cacador-grok…" },
      { aspect: "Modelos", space: "Claude, em três níveis por papel.", platform: "Haiku, Sonnet ou Opus por papel, mais o Grok 4.7 no Cursor CLI como caçador de outra família. O Cursor também é a reserva do runner e do writer." },
      { aspect: "Etapas", space: "Seis, de entender a pronto para PR.", platform: "Seis, com um teste humano entre testar e pronto para PR." },
      { aspect: "Revisão", space: "Incremental.", platform: "Proporcional ao risco, com 1, 2 ou 3 revisores, mais uma revisão independente antes do PR, em worktree isolada." },
      { aspect: "Segurança", space: "—", platform: "Sete gatilhos de revisão de segurança, entre eles login, banco, pagamentos, dados pessoais e as ferramentas do assistente de IA." },
      { aspect: "Vazão", space: "—", platform: "No máximo 3 esteiras de implementação ao mesmo tempo, com checkpoint automático." },
      { aspect: "Governança", space: "Push e PR só com a minha autorização.", platform: "Push, PR, merge, deploy e build de loja só com OK humano. Avaliação paga com OK por rodada. Testes reais do assistente, sem modelo simulado, e nada escreve em banco de produção." },
    ],
    why: {
      title: "Por que muda",
      body: [
        "O harness segue o tipo de trabalho e o risco do repositório. Numa ferramenta de uso próprio, o risco é a interface, e por isso há spec visual aprovada e papéis de design.",
        "Num produto financeiro com assistente de IA (o R.A.I., da REINO®), banco de dados e app de loja, o risco é dado, dinheiro e segurança. Por isso há spec de produto, banco de dados com revisor forte, gatilhos de segurança e OK humano para cada saída.",
      ],
    },
    footnote:
      "O repositório público herdr-harness traz 8 papéis. É o ponto de partida: cada repositório ganha os seus.",
    rails: {
      title: "As etapas de uma esteira",
      lock: "só eu aprovo",
      space: {
        name: "Space do Herdr",
        stages: [
          { label: "entender" },
          { label: "plano", lock: true },
          { label: "implementar" },
          { label: "revisar" },
          { label: "testar" },
          { label: "pronto para PR" },
        ],
      },
      platform: {
        name: "REINO® Platform",
        stages: [
          { label: "entender" },
          { label: "plano", lock: true },
          { label: "implementar" },
          { label: "revisar" },
          { label: "testar" },
          { label: "teste humano", human: true },
          { label: "pronto para PR" },
        ],
      },
    },
  },
  numbers: {
    id: "numeros",
    title: "Números",
    asOf: "Medidos até 2026-12-13",
    space: {
      title: "Space do Herdr",
      items: [
        { value: "222", label: "relatórios de entrega: 28 mapeamentos, 26 specs, 44 implementações e 61 revisões" },
        { value: "32", label: "registros “APROVADO” no log da missão" },
        { value: "3 a 7", label: "rodadas de revisão para fechar várias peças; a tabela CSV fechou na 7ª" },
        { value: "97%", label: "do consumo era releitura de cache; os implementadores respondiam por 59%" },
        { value: "53k → 42k", label: "contexto mínimo de cada worker, depois do enxugamento" },
        { value: "197 → 20", label: "chamadas de git status em 30 s; shells de varredura de 6 para 0; checagens em abas escondidas de 16 por minuto para 0" },
        { value: "+31.603/−3.527", label: "era o diff mostrado nas esteiras, contra +787/−46 do PR real; corrigido" },
        { value: "~45 mil", label: "arquivos migrados para fora do iCloud; git status abaixo de 0,4 s" },
      ],
      tests: {
        label: "Testes da conversa limpa",
        steps: [144, 173, 197, 224, 279, 323],
        caption: "323 testes: 322 passam, 1 é pulado, 0 falham.",
      },
    },
    platform: {
      title: "REINO® Platform",
      items: [
        { value: "20", label: "esteiras registradas: 7 abertas e 13 encerradas" },
        { value: "4", label: "das 7 abertas estão em teste humano; 1 está implementando, 1 pronta para PR e 1 em teste inicial" },
        { value: "21", label: "papéis configurados" },
      ],
      note: "Entre as entregas recentes estão melhorias no R.A.I., o assistente de IA da REINO®, no portal e no app, todas com testes e revisão independente.",
    },
  },
  learned: {
    id: "aprendizados",
    title: "O que aprendi",
    items: [
      { term: "O piloto que não executa é o que escala", detail: "O contexto do piloto é o recurso mais caro. Quando ele só decide e confere, a missão aguenta dezenas de entregas." },
      { term: "“Pronto” é uma alegação", detail: "O resumo de um worker só serve para triar. O aceite vem de um veredito separado, de arquivo:linha e de comando com código de saída." },
      { term: "Spec antes de código", detail: "Aprovar a spec cortou retrabalho visual. Quase todos os bugs reabertos vieram do uso real, e não da spec." },
      { term: "Medir antes de otimizar", detail: "A economia de contexto e o ganho de desempenho saíram de medições, não de intuição." },
      { term: "Dá para customizar sem fork", detail: "As extensões do próprio Herdr e um script externo bastaram, desde que os mods do app nunca sejam editados no lugar e cada mudança tenha backup." },
      { term: "O ambiente também é código", detail: "A sincronização em nuvem causava bugs que pareciam do app." },
    ],
    quote: "Assuma que está errado até o código provar o contrário.",
  },
  state: {
    id: "estado",
    title: "Onde está e o que falta",
    done: {
      label: "Concluído e aprovado",
      items: [
        "Barra enxuta, ícones de provedor e bolinhas de status",
        "Visualizador em abas, com busca e edição",
        "Esteiras com portão de plano e exclusão segura",
        "Conversa limpa v1.2, com anexos de documentos",
        "Avisos, economia de contexto e saída do iCloud",
      ],
    },
    pending: {
      label: "Pendente",
      items: [
        "Validação manual de vários itens no app real (cliques, arrastar, tema claro)",
        "Teste ponta a ponta de uma esteira com piloto real",
        "Atalhos de teclado, labels de papel e missão e identidade visual dos agentes",
      ],
    },
    paused: {
      label: "Pausado por decisão minha",
      items: ["A integração com bots externos para administrar Spaces: ficou só no mapeamento."],
    },
  },
  stack: {
    id: "stack",
    title: "Do que é feito",
    external: {
      label: "De terceiros",
      items: [
        { term: "Herdr", detail: "Open source. UI nativa em GPUI, mods em JS via gpui-kit, layouts e temas em JSON, CLI `hc` e `herdr-app`." },
        { term: "Claude Code", detail: "Os agentes, com três níveis de modelo." },
        { term: "Ferramentas", detail: "git worktrees, ffmpeg (sons), mermaid-cli (diagramas) e Node (testes dos mods)." },
      ],
    },
    mine: {
      label: "Meu",
      items: [
        { term: "hh", detail: "Script de harness em Python: papéis, spawn, esteiras, portão do plano, `done`, `shot` e renovação do piloto." },
        { term: "Papéis e skills", detail: "Os papéis e as skills piloto, test swarm e revisão." },
        { term: "Tema vibe", detail: "O tema “vibe” e tudo o que vem nele, como a conversa limpa e o `hh`." },
      ],
    },
  },
  practice: {
    "id": "fluxo-caso",
    "title": "Na prática: este site",
    "lead": "A versão 2 deste site passou por esse fluxo. Em 7 frentes de trabalho, a revisão reprovou 5 vezes antes de aprovar.",
    "shots": {
      "pilot": {
        "name": "print das 15h16",
        "caption": "15h16: peço este caso ao piloto (à esquerda). À direita, 3 agentes trabalhando e 1 pronto. Custo até ali: US$ 12.",
        "alt": "Print do Herdr: à esquerda, minha conversa com o piloto no Claude Code; à direita, a missão e a tripulação com piloto, verificar-deploy-vercel, v1-fundacao-cor-ui e dirigir-v2-cor-foto-texto."
      },
      "crew": {
        "name": "print das 20h16",
        "caption": "20h16: construção fechada, 2 agentes ainda trabalhando. Custo: US$ 17.",
        "alt": "Painel da tripulação do Herdr às 20h16: piloto e v2c-trocar-foto-blazer trabalhando; tripulação com 46M tokens e US$ 17."
      },
      "openFull": "Ver em tamanho real"
    },
    "review": {
      "title": "Uma reprovação de perto",
      "lead": "A demo do Arquivio levou 3 rodadas do revisor visual.",
      "rounds": [
        {
          "label": "Rodada 1",
          "approved": false,
          "verdict": "Reprovada",
          "text": "O cabeçalho da demo se sobrepunha entre 768 e 1024 px de largura."
        },
        {
          "label": "Rodada 2",
          "approved": false,
          "verdict": "Reprovada",
          "text": "Com container query melhorou, mas ainda sobrepunha entre 770 e 850 px."
        },
        {
          "label": "Rodada 3",
          "approved": true,
          "verdict": "Aprovada",
          "text": "O cabeçalho passou a encaixar pelo conteúdo medido: 272 medições de 320 a 1400 px, nenhuma sobreposição."
        }
      ]
    },
    "beforeAfter": {
      "title": "Antes e depois",
      "before": "Antes",
      "after": "Depois",
      "desktop": {
        "before": "Primeira tela do site antes da versão 2, em 1440 px: foto de rosto num círculo e os nomes das empresas em texto.",
        "after": "Primeira tela do site depois da versão 2, em 1440 px: retrato de terno de corpo inteiro e os logos das empresas em cor."
      },
      "mobile": {
        "before": "Primeira tela do site antes da versão 2, no celular (390 px): foto de rosto num círculo acima do nome.",
        "after": "Primeira tela do site depois da versão 2, no celular (390 px): retrato de terno até a cintura, ao lado do nome."
      }
    }
  },
  setup: {
    "id": "setup",
    "title": "Copie o meu setup",
    "lead": "Cole este prompt no Claude Code para montar o mesmo ambiente. Ele instala o Herdr oficial e o hh, avisa antes de cada passo e para quando precisar de você. Precisa de macOS, Python 3.9+ e git. Leia antes o README do repositório: alguns comandos consultam o uso das suas contas do Claude Code.",
    "prompt": {
      "title": "Prompt para colar no Claude Code",
      "text": "Você vai configurar o meu Mac com o runtime de agentes Herdr e uma camada de harness (\"hh\"), igual ao setup do autor.\nRepo do harness: https://github.com/vitorlperez/herdr-harness\nHerdr é de terceiros (Apache-2.0): https://herdr.dev . O harness precisa do herdr-core (`hc`): https://github.com/herdrdev/herdr-core\ne do app Herdr (`herdr-app`): https://github.com/herdrdev/herdr-app . NÃO do TUI (herdrdev/herdr): ele não fornece esses comandos.\n\nRegras: siga em ordem, diga o que vai rodar antes de cada passo, nunca invente nem peça segredos, nunca imprima tokens/chaves,\nnunca leia nem copie minhas credenciais (única exceção: a checagem de uso de contas do `hh`, descrita no passo 4), e pare e pergunte quando faltar algo. Eu faço o login do Claude Code.\nNão faça push, não publique e não crie repositórios remotos.\n\n0. Pré-requisitos: macOS, git, Python 3.9+, Claude Code logado. Confira cada um e reporte.\n1. Instale o herdr-core e o app Herdr usando SÓ estes comandos oficiais (herdr.dev/core, herdr.dev/download e READMEs de herdrdev/herdr-core e\n   herdrdev/herdr-app); mostre cada comando antes de rodar:\n   `curl -fsSL https://releases.herdr.dev/core/install.sh | sh`   (herdr-core, fornece `hc`)\n   `curl -fsSL https://releases.herdr.dev/app/install.sh | sh`    (app Herdr, fornece `herdr-app`; ou eu baixo o .dmg em https://herdr.dev/download)\n   NÃO instale o `herdr` por brew/mise (é o TUI, não serve). Confirme `hc --version` e `herdr-app --version` e ~/.local/bin no PATH;\n   se não, pergunte antes de editar meu perfil do shell.\n2. Clone: `git clone https://github.com/vitorlperez/herdr-harness ~/herdr-harness && cd ~/herdr-harness`.\n   Leia o README.md e passe os olhos em bin/hh e install.sh antes de rodar; avise se algo parecer estranho.\n3. Rode `./install.sh --dry-run`, mostre a saída e depois `./install.sh` (copia o `hh` para ~/.local/bin, os papéis para\n   ~/.config/herdr-core/harness/, nunca sobrescreve um harness.json existente e instala a skill `herdr-pilot`). Garanta ~/.local/bin no PATH.\n4. Verifique: `hh --help`, `hh config` (8 papéis) e `hh skills`.\n   Avise-me, antes de eu rodar `hh spawn`, `hh pilot` ou `hh lane new`: para escolher a conta do Claude Code com folga, esses comandos e o\n   `hh accounts` leem, de cada conta da config do hh (mesmo que seja uma só), o token OAuth do Claude Code no Keychain e o enviam só a\n   https://api.anthropic.com/api/oauth/usage para consultar o uso, sempre que o cache local de 90 s estiver vencido; se o token expirou, o hh roda\n   `claude auth status` para o Claude Code renová-lo. O endpoint não é documentado e não há opção para desligar. NÃO rode esses comandos sem eu\n   pedir e aceitar; `hh --help`, `hh config`, `hh skills` e `hh lanes` não fazem isso.\n5. Skills opcionais de terceiros (oc-blackbox, oc-stamp, oc-route, advanced-evaluation, pr-review-toolkit, agent-harness-construction):\n   NÃO estão no repo. Pergunte se quero; se sim, ajude a achar cada uma na fonte oficial (conferindo a licença) e rode\n   `./install.sh --full-skills`. Se não, mantenha o padrão (papéis sem skills).\n6. Num repo de teste meu, crie `.herdr/roles/pilot.md` e `.herdr/mission.md` a partir de ~/herdr-harness/templates/space/ e rode `hh config`.\n7. Esteiras com trava do plano: explique `hh lane new --id <ID> --title \"<título>\"` (1 worktree + 1 Space + 1 piloto); o piloto escreve\n   o plano.md; SÓ EU aprovo (`hh lane approve <ID>`), a aprovação é um sha256 e plano alterado reabre a trava. Você nunca aprova.\n8. Opcional: se uso Linear ou Jira, ajude a conectar o MCP no Claude Code (eu faço o login) e mostre `hh lane set --source linear|jira`.\n9. Final: rode `hh lanes` e `hh pilot --help`, resuma o que foi instalado e como desfazer.\n\nEu forneço: login do Claude Code, um repo de teste, o conector de tarefas (se usar) e a aprovação de cada plano.",
      "copyLabel": "Copiar prompt"
    },
    "links": [
      {
        "label": "README no GitHub",
        "href": "https://github.com/vitorlperez/herdr-harness"
      },
      {
        "label": "Herdr oficial",
        "href": "https://herdr.dev"
      }
    ],
    "roles": {
      "label": "Ver os 8 papéis",
      "note": "Cada papel carrega skills, instruções prontas para um tipo de trabalho. As skills piloto, test swarm e revisão são minhas; as outras listadas são de terceiros.",
      "list": [
        {
          "id": "pilot",
          "model": "opus",
          "does": "Planeja, delega e verifica. Não executa.",
          "skills": []
        },
        {
          "id": "scout",
          "model": "haiku",
          "does": "Pesquisa e mapeia, só leitura.",
          "skills": []
        },
        {
          "id": "builder",
          "model": "sonnet",
          "does": "Implementa, testa e faz commit.",
          "skills": [
            "oc-blackbox",
            "oc-stamp"
          ]
        },
        {
          "id": "reviewer",
          "model": "sonnet",
          "does": "Revisa as mudanças, sem editar.",
          "skills": [
            "advanced-evaluation",
            "pr-review-toolkit"
          ]
        },
        {
          "id": "runner",
          "model": "haiku",
          "does": "Build, testes e logs.",
          "skills": []
        },
        {
          "id": "writer",
          "model": "sonnet",
          "does": "Escreve docs e textos.",
          "skills": []
        },
        {
          "id": "architect",
          "model": "opus",
          "does": "Só por escalonamento: decisão difícil ou bug travado.",
          "skills": [
            "agent-harness-construction"
          ]
        },
        {
          "id": "harness-smith",
          "model": "opus",
          "does": "Ajusta papéis e skills.",
          "skills": [
            "oc-route",
            "agent-harness-construction",
            "advanced-evaluation"
          ]
        }
      ]
    }
  },
};

export default page;
