# vitorperez.dev

Portfólio pessoal de Vitor Perez: experiência, empresas e projetos, com demos interativas dos projetos. Bilíngue (pt-BR e EN, com seletor de idioma).

## Stack

- Next.js 16 (App Router) com export estático (`output: 'export'`)
- React 19
- Tailwind CSS v4
- Framer Motion só nas demos, carregado sob demanda

## Como rodar

Requer Node.js 24.

```bash
npm install      # dependências
npm run dev      # servidor de desenvolvimento
npm run build    # gera o site estático em out/
npm test         # testes (node --test)
npm start        # serve out/ localmente (depois do build)
```

## Configuração na Vercel

- **Framework Preset:** Next.js (detectado automaticamente).
- **Root Directory:** `.`.
- **Install Command:** `npm ci`.
- **Build Command:** `npm run build`.
- **Output Directory:** `out` (o preset detecta pelo `output: 'export'`).
- **Node.js:** 24.x.
- **Variáveis de ambiente:** nenhuma. Se houver, só `NEXT_PUBLIC_*` não sensíveis.
- **Start Command:** não se aplica (site estático). `npm start` (`npx serve@14 out`) é só para teste local.
- **Functions / Edge / ISR:** nenhuma.
