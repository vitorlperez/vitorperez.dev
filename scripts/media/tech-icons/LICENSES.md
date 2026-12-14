# Ícones de tecnologia: origem e licenças

Origem: **Simple Icons 16.41.0** (`npm pack simple-icons@16.41.0`, pasta `icons/<slug>.svg`; https://simpleicons.org). Copiados sem alteração para `src/`.
O repositório e o pacote são **CC0 1.0 Universal** (`LICENSE.md` do pacote conferido). O `DISCLAIMER.md` do pacote ressalva que CC0 não vale necessariamente para cada marca: a licença por ícone vem de `data/simple-icons.json`.

Uso: referencial (nomear a tecnologia usada), pequeno, monocromático, ao lado do nome, sem sugerir parceria ou endosso. Se uma marca pedir, o ícone sai (mover o nome para `TECH_SEM_ICONE` em `scripts/media/tech-icons.mjs`) e o nome continua em texto.

| Slug | Marca | Licença do ícone (simple-icons.json) | Diretrizes de marca (`guidelines`) |
|---|---|---|---|
| python | Python | sem campo `license` (marca de terceiros; uso referencial) | https://www.python.org/community/logos/ |
| postgresql | PostgreSQL | idem | https://www.postgresql.org/about/policies/trademarks/ |
| mysql | MySQL | idem | https://www.mysql.com/about/legal/logos.html |
| mariadb | MariaDB | idem | https://mariadb.com/about-us/logos/ |
| typescript | TypeScript | idem | https://www.typescriptlang.org/branding |
| nextdotjs | Next.js | idem | https://vercel.com/design/brands#next-js |
| expo | Expo | idem | https://expo.dev/brand/ |
| redis | Redis | idem | https://redis.io/brand-guidelines |
| datadog | Datadog | idem | https://www.datadoghq.com/about/resources/ |
| docker | Docker | idem | https://www.docker.com/company/newsroom/media-resources/ |
| jquery | jQuery | idem | https://brand.jquery.org/logos/ |
| django, fastapi, flask, pytest, langchain, react, mongodb | respectivas marcas | idem | sem URL de `guidelines` no JSON |
| sqlalchemy | SQLAlchemy | MIT | sem URL no JSON |
| javascript | JavaScript | MIT | sem URL no JSON |
| bootstrap | Bootstrap | MIT | https://getbootstrap.com/docs/5.3/about/brand |

As URLs vêm do campo `guidelines` de `data/simple-icons.json` (16.41.0). Prioridade de atenção: MySQL (Oracle), MariaDB e Python (PSF) têm política de logo mais restritiva; o uso aqui é só referencial (nomear a tecnologia, pequeno, ao lado do nome), sem alterar o símbolo nem sugerir parceria. Se uma marca pedir, o ícone sai.

React Native usa o símbolo `react`.

## Avisos MIT (SQLAlchemy, JavaScript, Bootstrap)

Estes três ícones são distribuídos sob a licença MIT pelos respectivos titulares (campo `license` do Simple Icons 16.41.0; fontes: `source` no mesmo JSON). Permissão concedida, sem custo, para usar, copiar, modificar e distribuir, desde que este aviso seja mantido. **Os ícones são fornecidos "como estão", sem garantia de qualquer tipo.** Direitos autorais dos titulares de cada marca.

## Fora do sprite, por decisão

Vue.js (CC BY-NC-SA 4.0: NC/SA incompatíveis com o site), WhatsApp API e Meta API (direcao.md:224), AWS e serviços (fora do Simple Icons; diretrizes próprias), pgvector (sem logo) e conceitos (LLM, RAG, etc.).
