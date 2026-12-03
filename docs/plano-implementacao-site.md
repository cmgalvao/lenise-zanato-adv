# Site de produção de Lenise Zanato Advocacia: plano de implementação

> **Para quem executar:** use superpowers:subagent-driven-development ou superpowers:executing-plans para seguir este plano, uma tarefa por vez. Os passos usam caixas de marcar (`- [ ]`) para acompanhar o andamento.

**Objetivo:** construir em Astro o site estático da Lenise Zanato Advocacia, pensado primeiro para o celular e para o SEO local, a partir da demonstração aprovada, e deixá-lo pronto para a Netlify sem publicar.

**Arquitetura:** um projeto Astro em `C:\Projetos\lenise-zanato-site`, sem framework de interface. Os dados do escritório ficam num único arquivo TypeScript. Os textos ficam em coleções Markdown. Os comportamentos são scripts pequenos em TypeScript puro, com a lógica em funções puras testadas com Vitest. O comportamento no navegador é testado com Playwright, e o HTML gerado é conferido por testes que leem a pasta `dist`.

**Tecnologias:** Astro (versão estável mais recente), TypeScript, Vitest, Playwright e @axe-core/playwright, Fontsource, `astro:assets` com sharp, @astrojs/sitemap, smol-toml (só nos testes), Lighthouse CLI.

**Design:** `G:\Meu Drive\PROJETOS\2026-2027 SITES\LZ ADVOCACIA - LENISE ZANATO\Site\design-site-producao.md`. Este plano parte desse documento, e quem executar deve ler os dois. A referência visual é `Site/Lenise-Zanato-site-versao-B.html`: copie dela o CSS e o comportamento, não reescreva do zero.

## Restrições globais

- Nunca abrir, ler nem copiar a pasta `Dominio/` do Drive.
- Nome sempre "Lenise Zanato Advocacia", sem a sigla LZ. Nada de emojis, exclamações, preços, depoimentos ou promessas de resultado.
- OAB exibida exatamente como `OAB/RS 96.533`.
- Áreas sempre nesta ordem: Previdenciário, Consumidor, Família, Trabalhista. Os ícones são `previdencia`, `balanca`, `familia` e `maleta`.
- Cores: `--verde-oliva:#33421f`, `--dry-grass:#aaa77a`, `--warm-dust:#d8c6a5`, `--cream-field:#f5ecd8`, `--soil-brown:#4a3428`, `--laranja-vivo:#ff5614`, `--marfim:#f5f0e7`, `--branco:#ffffff`.
- Laranja só em botões e em detalhes pequenos sobre o verde. Sobre o creme e o warm dust, só como preenchimento de botão. Nunca em blocos ou fundos, nunca no logotipo.
- Texto sobre o laranja em `#ffffff`, com pelo menos 19 px e `font-weight:600`.
- Fontes: Gelasio (títulos), Open Sans (texto), Vazirmatn 500 (só o nome gigante), Fira Code 500 (só "ADVOCACIA"). Todas pelo Fontsource, subconjunto `latin`, com `font-display: swap`.
- Cantos retos e sem sombras. Foco visível com `outline: 2px solid` na cor do texto do contexto.
- Áreas de toque com pelo menos 44 × 44 px. Nenhuma rolagem lateral de 360 px em diante.
- Todo movimento é desligado com `prefers-reduced-motion: reduce`.
- Domínio: `https://www.lenisezanatoadvocacia.com.br`, com `trailingSlash: 'never'` e `build.format: 'file'`.
- Telefone e WhatsApp: exibidos como `(55) 99188-8782`, com os links `https://wa.me/5555991888782` e `tel:+5555991888782`.
- Horário: de segunda a sexta, das 08:00 às 12:00 e das 13:30 às 17:30, no fuso `America/Sao_Paulo`.
- Prazo de resposta exibido: `Respondo no mesmo dia útil.`
- Os textos que eu escrever levam `revisar: true` no frontmatter e entram em `docs/textos-para-revisar.md`.
- O texto de `Textos/Página_Sobre.txt` entra sem mudar nenhuma frase.
- Cada commit termina com a linha `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.

## Pontos de atenção na revisão

1. **Visitante com o relógio do aparelho em outro fuso.** O relógio e o estado do atendimento seguem sempre o horário de Brasília. O teste está na Tarefa 2: `2026-12-07T14:00:00Z` (segunda, 11h em Brasília) dá `aberto`.
2. **JavaScript desligado ou script com erro.** O nome gigante, as áreas e as perguntas continuam visíveis, e o formulário continua sendo enviado. Nada pode ficar escondido esperando uma animação. O teste está na Tarefa 6 (Playwright com `javaScriptEnabled: false`).
3. **Telefone digitado de vários jeitos no formulário.** `(55) 99188-8782`, `55991888782`, `+55 55 99188-8782` e `5599188878` são aceitos; `123` e `abc` são recusados. O teste está na Tarefa 9.
4. **Celular de 360 px com textos longos** (o título de Previdenciário, o e-mail, o endereço). Não pode haver rolagem lateral em nenhuma página. O teste está na Tarefa 14 e roda em todas as rotas.
5. **Cookies recusados ou nunca respondidos.** Nenhum pedido pode sair para `googletagmanager.com` nem para `google-analytics.com`. O teste está na Tarefa 11.

---

### Tarefa 1: Projeto, Git e base de testes

**Arquivos:**
- Criar: `C:\Projetos\lenise-zanato-site\` (projeto Astro mínimo, sem template de exemplo), `.gitignore`, `astro.config.mjs`, `vitest.config.ts`, `playwright.config.ts`, `tests/unit/fumaca.test.ts`
- Criar: `docs/design-site-producao.md` e `docs/plano-implementacao-site.md` (cópias dos arquivos do Drive)

**Interfaces:**
- Produz: os scripts `npm run dev`, `npm run build`, `npm run preview`, `npm test` (Vitest), `npm run test:e2e` (Playwright, contra `astro preview` na porta 4321) e `npm run test:dist` (Vitest sobre `dist`).

- [ ] **Passo 1:** Rodar `npm create astro@latest lenise-zanato-site -- --template minimal --typescript strict --no-git --install` dentro de `C:\Projetos`. Depois rodar `git init -b main`.
- [ ] **Passo 2:** No `.gitignore`, incluir `node_modules`, `dist`, `.astro`, `.env*`, `.superpowers`, `test-results`, `playwright-report` e `lighthouse`.
- [ ] **Passo 3:** Configurar `astro.config.mjs` com `site: 'https://www.lenisezanatoadvocacia.com.br'`, `trailingSlash: 'never'`, `build: { format: 'file' }` e `compressHTML: true`.
- [ ] **Passo 4:** Instalar `vitest`, `@playwright/test`, `@axe-core/playwright`, `linkedom` e `smol-toml` como dependências de desenvolvimento, e depois rodar `npx playwright install chromium webkit`. No Playwright, configurar os projetos `celular` (390 × 844, `isMobile`, `hasTouch`) e `desktop` (1280 × 800), com o `webServer` rodando `npm run build && npm run preview`.
- [ ] **Passo 5:** Escrever `tests/unit/fumaca.test.ts` com `expect(1 + 1).toBe(2)`, rodar `npm test` e ver PASS. Rodar `npm run build` e ver sair sem erro.
- [ ] **Passo 6:** Copiar o documento de design e este plano para `docs/`. Fazer o commit `chore: projeto Astro com Vitest e Playwright`.

### Tarefa 2: Dados do escritório e lógica do horário

**Arquivos:**
- Criar: `src/data/escritorio.ts`, `src/lib/horario.ts`
- Testar: `tests/unit/escritorio.test.ts`, `tests/unit/horario.test.ts`

**Interfaces:**
- Produz:
  - `export const escritorio: Escritorio`, com os campos `nome`, `advogada`, `oab`, `endereco` (`rua`, `numero`, `sala`, `bairro`, `cidade`, `uf`, `cep`), `telefoneExibicao`, `linkWhatsApp`, `linkTelefone`, `email`, `instagram` (`usuario`, `url`), `perfilGoogle: string | null`, `geo: { lat: number; lng: number } | null`, `cidadeTopo`, `prazoResposta`, `atendimento` (`dias: number[]` com 1 a 5, `turnos: { inicio: string; fim: string }[]`), `online: true` e `areas: AreaResumo[]`, onde `AreaResumo` é `{ slug, nome, titulo, icone }`.
  - `export type EstadoAtendimento = { tipo: 'aberto' | 'almoco' | 'antes' | 'fechado'; hora: string; mensagem: string; posicao: number | null }`.
  - `export function estadoAtendimento(agora: Date): EstadoAtendimento`.

- [ ] **Passo 1: Testes de dados.** `escritorio.oab === 'OAB/RS 96.533'`; `escritorio.linkWhatsApp === 'https://wa.me/5555991888782'`; `escritorio.linkTelefone === 'tel:+5555991888782'`; `escritorio.endereco.cep === '98400-000'`; `escritorio.areas.map(a => a.slug)` é igual a `['previdenciario','consumidor','familia','trabalhista']`; os ícones são `['previdencia','balanca','familia','maleta']`.
- [ ] **Passo 2: Testes de horário.** Todas as datas em UTC; Brasília é UTC−3, sem horário de verão:
  - segunda `2026-12-07T10:59Z` (07:59) → `antes`, mensagem `O atendimento começa às 8h.`
  - `T11:00Z` (08:00) → `aberto`, mensagem `Atendimento aberto agora, até as 12h.`, `posicao` 0
  - `T14:00Z` (11:00) → `aberto`
  - `T15:00Z` (12:00) → `almoco`, mensagem `Intervalo do almoço. O atendimento volta às 13h30.`
  - `T16:29Z` (13:29) → `almoco`
  - `T16:30Z` (13:30) → `aberto`, mensagem `Atendimento aberto agora, até as 17h30.`
  - `T20:30Z` (17:30) → `fechado`, mensagem `Fora do horário. Deixe sua mensagem e retorno no próximo dia útil.`, `posicao` null
  - sábado `2026-12-12T14:00Z` → `fechado`
  - `hora` vem formatada como `HH:MM` (por exemplo, `11:00`)
  - `posicao` vai de 0 a 1 na régua das 8h às 17h30, com o almoço ocupando o próprio trecho; às 12:45 dá 0,5.
- [ ] **Passo 3:** Rodar `npm test` e ver os testes falharem.
- [ ] **Passo 4:** Implementar `escritorio.ts` com os valores da seção 5 do design (`perfilGoogle: null` e `geo: null` até o Carlos enviar o link) e `estadoAtendimento`, com `Intl.DateTimeFormat('pt-BR', { timeZone: 'America/Sao_Paulo', … }).formatToParts`.
- [ ] **Passo 5:** Rodar `npm test` e ver PASS. Fazer o commit `feat: dados do escritório e estado do atendimento`.

### Tarefa 3: Estilos globais, fontes, ícones e logotipos

**Arquivos:**
- Criar: `src/styles/tokens.css`, `src/styles/base.css`, `src/components/Icone.astro`, `src/components/Logo.astro`
- Copiar: os 12 SVG de `Design System/assets/Icones/` para `src/assets/icones/`; e `Lenise_Zanato_{Principal,Negativo_Oliva,Creme,Linha_Principal,Linha_Negativo_Oliva,Linha_Creme}.svg` de `Design System/assets/Logos/` para `src/assets/logos/`
- Testar: `tests/unit/icone.test.ts`

**Interfaces:**
- Produz:
  - `<Icone nome="whatsapp" class? tamanho?=24 />`: insere o SVG em linha com `stroke="currentColor"`, `aria-hidden="true"` e `focusable="false"`.
  - `<Logo versao="principal|negativo|creme" linha?={boolean} class? />`: insere o SVG em linha com `role="img"` e `aria-label="Lenise Zanato Advocacia"`.
  - `export function svgComCorAtual(svg: string): string` em `src/lib/svg.ts`.
- `tokens.css` traz as cores e os espaços (`--space-1` 8px, `--space-2` 16px, `--space-3` 24px, `--space-5` 40px, `--space-8` 64px, `--space-12` 96px) e as famílias de fonte. `base.css` traz o reset, a classe `.light` e o foco, a partir da demonstração.

- [ ] **Passo 1: Teste.** `svgComCorAtual('<svg stroke="#4a3428"><path/></svg>')` contém `stroke="currentColor"` e não contém `#4a3428`. Quando a entrada não tem `stroke`, o resultado é igual à entrada.
- [ ] **Passo 2:** Rodar o teste e ver falhar. Implementar `src/lib/svg.ts` e os dois componentes, que leem os SVG com `import x from '…svg?raw'`. Rodar o teste e ver PASS.
- [ ] **Passo 3:** Instalar `@fontsource/gelasio` (400, 400-italic, 600), `@fontsource/open-sans` (400, 600), `@fontsource/vazirmatn` (500) e `@fontsource/fira-code` (500), importando só os arquivos `latin`. Declarar fontes de reserva com métricas ajustadas (`size-adjust`, `ascent-override`) para Georgia e Arial.
- [ ] **Passo 4:** Fazer o commit `feat: tokens, fontes, ícones e logotipos`.

### Tarefa 4: Layout, SEO da página e dados estruturados

**Arquivos:**
- Criar: `src/layouts/Base.astro`, `src/components/Seo.astro`, `src/lib/schema.ts`
- Testar: `tests/unit/schema.test.ts`

**Interfaces:**
- Consome: `escritorio` (Tarefa 2).
- Produz:
  - `<Base titulo descricao caminho imagemOg? trilha?={Trilha[]} schemas?={object[]} semIndice?={boolean} paginaInicial?={boolean}>`, onde `Trilha = { nome: string; caminho: string }`.
  - `schemaEscritorio(): object`, `schemaPessoa(): object`, `schemaFaq(itens: { pergunta: string; resposta: string }[]): object`, `schemaTrilha(trilha: Trilha[]): object`, `schemaServico(area: AreaResumo, descricao: string): object`, `schemaListaAreas(): object`.
- `Seo.astro` gera o `<title>`, a `description`, a `canonical` (`site` + `caminho`), as metatags `og:*` (`og:locale` `pt_BR`, imagem de 1200 × 630) e `twitter:card` `summary_large_image`, além de `noindex` quando `semIndice`. `Base` inclui o JSON-LD com `schemaEscritorio()` mais os `schemas`, aplica `@view-transition { navigation: auto }` só fora do `reduce` e traz o link "Pular para o conteúdo".

- [ ] **Passo 1: Testes.**
  - `schemaEscritorio()['@type']` é igual a `['LegalService','Attorney']`.
  - `address.postalCode === '98400-000'` e `addressLocality === 'Frederico Westphalen'`.
  - `openingHoursSpecification` tem 2 itens, ambos com `dayOfWeek` Monday a Friday e os horários `opens`/`closes` `08:00`/`12:00` e `13:30`/`17:30`.
  - `telephone === '+55-55-99188-8782'`.
  - `sameAs` contém `https://www.instagram.com/lenise_adv/`.
  - `schemaTrilha([{nome:'Início',caminho:'/'},{nome:'Áreas',caminho:'/areas'}]).itemListElement[1].item === 'https://www.lenisezanatoadvocacia.com.br/areas'`.
  - `schemaFaq` gera `mainEntity[0]['@type'] === 'Question'`.
- [ ] **Passo 2:** Rodar e ver falhar. Implementar. Rodar e ver PASS.
- [ ] **Passo 3:** Fazer o commit `feat: layout base, SEO e schema`.

### Tarefa 5: Navegação (barra de cima, menu do celular, barra de agendar e rodapé)

**Arquivos:**
- Criar: `src/components/BarraTopo.astro`, `src/components/MenuCelular.astro`, `src/components/BarraAgendar.astro`, `src/components/Contatos.astro`, `src/components/Rodape.astro`, `src/scripts/navegacao.ts`
- Testar: `tests/e2e/navegacao.spec.ts`

**Interfaces:**
- Consome: `Icone`, `Logo`, `escritorio`, `Base`.
- Produz:
  - `<Contatos tema="verde|claro" />`, com 5 links nesta ordem: WhatsApp, Telefone, E-mail, Instagram e Endereço. O endereço aponta para `escritorio.perfilGoogle ?? rota do Google Maps`. Cada link tem `data-evento` (`clique_whatsapp`, `clique_telefone`, `clique_email`, `clique_instagram`, `clique_como_chegar`).
  - O id `#contatos-rodape` no rodapé e o atributo `data-esconde-barra` nos elementos que escondem a barra de agendar.
- O menu é um `<dialog id="menu">` com os itens numerados 01 a 08: Início, Previdenciário, Consumidor, Família, Trabalhista, Sobre, Dúvidas (`/#duvidas`) e Contato. Os links de agendar apontam para `/contato#formulario`.

- [ ] **Passo 1: Testes no Playwright, com uma página de teste temporária que usa `Base`.**
  - No `celular`: ao tocar em "Menu", o `dialog` fica aberto e o foco vai para o primeiro link; Esc fecha o menu e o foco volta ao botão; o botão tem `aria-expanded` com `true` e depois `false`.
  - No `celular`: `[data-barra-agendar]` fica visível no topo da página e escondido depois de rolar até `#contatos-rodape`.
  - No `desktop`: `[data-barra-agendar]` fica oculto.
  - Os 5 links de `Contatos` têm `boundingBox().height >= 44`.
  - O link de WhatsApp tem `href` `https://wa.me/5555991888782` e o rodapé contém `OAB/RS 96.533`.
- [ ] **Passo 2:** Rodar e ver falhar. Implementar a partir do CSS da demonstração (`.mini`, `.contact .side`, `.legal`). A barra de agendar usa `position: fixed`, `padding-bottom: env(safe-area-inset-bottom)`, a frase `Respondo no mesmo dia útil.` com o marcador laranja, o botão de WhatsApp de 48 px e o botão laranja "Agendar consulta". O `body` ganha `padding-bottom` igual à altura da barra quando ela existe. O IntersectionObserver fica em `navegacao.ts`.
- [ ] **Passo 3:** Rodar e ver PASS. Fazer o commit `feat: navegação, barra de agendar e rodapé`.

### Tarefa 6: Página inicial, parte estática

**Arquivos:**
- Criar: `src/pages/index.astro`, `src/components/inicio/{Topo,Abertura,FaixaImagens,Declaracao,ComoFunciona,ListaAreas,SobreResumo,Duvidas,ContatoInicio}.astro`, `src/scripts/nome-gigante.ts`
- Testar: `tests/e2e/inicio.spec.ts`

**Interfaces:**
- Consome: tudo das Tarefas 2 a 5, mais a coleção `areas` e as dúvidas da página inicial (Tarefa 7; até lá, valores provisórios que a Tarefa 7 substitui).
- `ListaAreas` usa `<details>` com o ícone e, ao abrir, o link `Ver a página de {nome}` para `/areas/{slug}`. Por CSS, o ícone se desenha com `stroke-dasharray`/`dashoffset` quando `[open]`.
- `Declaracao` tem fundo `--cream-field`, texto `--soil-brown`, o `em` em `--verde-oliva` e o SVG do labirinto com `data-labirinto` (o movimento vem na Tarefa 8).
- Na `Abertura` entra a linha nova abaixo dos botões, `Ou fale pelo WhatsApp, (55) 99188-8782. Respondo no mesmo dia útil.`, com o número como link.

- [ ] **Passo 1: Testes.**
  - Há exatamente um `h1`, com o texto `Direito explicado com clareza, para você decidir com segurança.`
  - O topo mostra `Advocacia em Frederico Westphalen/RS` e `OAB/RS 96.533`.
  - Os títulos das áreas aparecem na ordem Previdenciário, Consumidor, Família, Trabalhista.
  - Abrir "Família" mostra um link com `href="/areas/familia"`.
  - O fundo da seção `[data-secao=declaracao]` é `rgb(245, 236, 216)`.
  - Nenhum elemento com fundo `rgb(255, 86, 20)` tem largura maior que 50% da janela, o que garante que não há bloco laranja.
  - Com `javaScriptEnabled: false`, `.mast` fica visível, com opacidade 1 e altura maior que 0, e os `<details>` abrem com um clique.
- [ ] **Passo 2:** Rodar e ver falhar. Montar as seções portando o HTML e o CSS da demonstração, com mobile first: o CSS base é o do celular e `@media (min-width: …)` amplia. Trocar os dados provisórios pelos de `escritorio`. A animação de entrada do nome só roda com a classe `.js` e fora do `reduce`, como na demonstração. `nome-gigante.ts` porta a função `fit()`.
- [ ] **Passo 3:** Rodar e ver PASS. Fazer o commit `feat: página inicial`.

### Tarefa 7: Conteúdo (áreas, dúvidas e política)

**Arquivos:**
- Criar: `src/content.config.ts`, `src/content/areas/{previdenciario,consumidor,familia,trabalhista}.md`, `src/content/duvidas/inicio.md`, `src/content/paginas/politica-de-privacidade.md`, `docs/textos-para-revisar.md`
- Testar: `tests/unit/conteudo.test.ts`

**Interfaces:**
- Produz:
  - A coleção `areas`, com o frontmatter `{ ordem: 1–4, descricaoBusca, situacoes: string[], documentos: string[], duvidas: {pergunta, resposta}[] (exatamente 3), revisar: boolean }`. O id do arquivo é o `slug`. Nome, título, ícone e foto (`area-{slug}`) vêm de `escritorio.areas`, cruzados pelo `slug`, para não repetir dados. O corpo é o texto oficial.
  - A coleção `duvidas`: `{ itens: {pergunta, resposta}[] (exatamente 5), revisar }`.
  - A coleção `paginas`: `{ titulo, descricaoBusca, revisar }`.

- [ ] **Passo 1: Testes.** Ler os arquivos com `gray-matter`, ou validar pelo schema do `content.config`:
  - cada área tem 3 dúvidas, `ordem` 1 a 4 na sequência oficial e `descricaoBusca` com 120 a 160 caracteres;
  - o corpo de `familia.md` contém exatamente o parágrafo de "Direito de Família" de `Textos/Textos_Areas_Atuacao.txt`;
  - nenhum texto de `src/content` contém `!`, `garant` (para pegar "garantimos" ou "garantia de resultado"), `R$` ou emojis (`/\p{Extended_Pictographic}/u`).
  
  O texto oficial de Previdenciário contém "garantia dos direitos previdenciários": o teste aceita esse trecho exato do texto oficial e procura `garant` só no restante.
- [ ] **Passo 2:** Rodar e ver falhar. Escrever o conteúdo. O texto oficial vem sem nenhuma mudança. Para cada área, escrever 3 a 5 situações comuns, 4 a 6 documentos úteis e 3 dúvidas (`revisar: true`). Na página inicial vão 5 dúvidas: como agendar, atendimento online, o que levar, honorários (contrato escrito e tabela da OAB) e sigilo (LGPD). A política segue a seção 6 do design. Listar tudo em `docs/textos-para-revisar.md`.
- [ ] **Passo 3:** Trocar os valores provisórios da Tarefa 6 pelas coleções. Rodar `npm test` e `npm run test:e2e` e ver PASS. Fazer o commit `feat: conteúdo das áreas, dúvidas e política`.

### Tarefa 8: Relógio com a régua e fio de labirinto

**Arquivos:**
- Criar: `src/components/Relogio.astro`, `src/scripts/relogio.ts`, `src/lib/labirinto.ts`, `src/scripts/labirinto.ts`
- Modificar: `src/components/inicio/Abertura.astro`, `src/components/inicio/ContatoInicio.astro` e `src/components/inicio/Declaracao.astro`, para usar os dois componentes
- Testar: `tests/unit/labirinto.test.ts`, `tests/e2e/movimento.spec.ts`

**Interfaces:**
- Consome: `estadoAtendimento` (Tarefa 2).
- Produz:
  - `<Relogio tema="verde" />`, com `[data-relogio]`, `[data-hora]`, `[data-mensagem]` e `[data-marcador]` (`left: posicao*100%`, oculto quando `posicao` é null). Os trechos da régua vão em creme e o almoço tracejado em `--dry-grass`.
  - `export const LABIRINTO = 'M0 60 H40 V20 H90 V100 H60 V75 H130 V30 H170 V90 H210 V60 H600'`.
  - `export function caminhoLabirinto(t: number): string`: devolve o `d` interpolado entre `LABIRINTO` (t=0) e a reta com os mesmos comandos (t=1, todos os V em 60 e `H60` virando `H90`); `t` é limitado a 0..1.

- [ ] **Passo 1: Testes unitários.** `caminhoLabirinto(0) === LABIRINTO`; `caminhoLabirinto(1)` não contém nenhum `V` diferente de `V60`; `caminhoLabirinto(2) === caminhoLabirinto(1)`; `caminhoLabirinto(0.5)` contém `V40` (de 20 até 60).
- [ ] **Passo 2: Testes no Playwright.**
  - Com `page.clock.setFixedTime(new Date('2026-12-07T15:10:00Z'))`, `[data-mensagem]` mostra `Intervalo do almoço. O atendimento volta às 13h30.`
  - Com `reducedMotion: 'reduce'`, o `d` do caminho é a reta, mesmo antes de rolar.
- [ ] **Passo 3:** Rodar e ver falhar. Implementar. O script do labirinto usa um listener de rolagem `passive` e `requestAnimationFrame`, e `t` = quanto da seção já atravessou a janela (de 0 a 1). O relógio atualiza a cada 30 s.
- [ ] **Passo 4:** Rodar e ver PASS. Fazer o commit `feat: relógio com régua e fio de labirinto`.
- [ ] **Passo 5: Primeiro checkpoint com o Carlos.**
  - Abrir `npm run preview` no navegador em 390 px e mostrar a página inicial (abertura, declaração, áreas e barra de agendar). Depois mostrar em 1280 px.
  - Mostrar a linha nova do WhatsApp na abertura, que é uma mudança na demonstração.
  - Esperar os ajustes antes de seguir.

### Tarefa 9: Páginas internas e formulário

**Arquivos:**
- Criar:
  - páginas: `src/pages/areas/index.astro`, `src/pages/areas/[slug].astro`, `src/pages/sobre.astro`, `src/pages/contato.astro`, `src/pages/obrigado.astro`, `src/pages/politica-de-privacidade.astro`, `src/pages/404.astro`;
  - componentes: `src/components/Trilha.astro`, `src/components/Formulario.astro`;
  - lógica: `src/lib/validacao.ts`, `src/scripts/formulario.ts`.
- Testar: `tests/unit/validacao.test.ts`, `tests/e2e/paginas.spec.ts`, `tests/e2e/formulario.spec.ts`

**Interfaces:**
- Consome: `Base`, `schemaTrilha`, `schemaFaq`, `schemaServico`, `schemaPessoa` e as coleções da Tarefa 7.
- Produz:
  - `export function telefoneValido(valor: string): boolean` (10 ou 11 dígitos, depois de tirar o `55` inicial quando sobram 12 ou 13);
  - `export function validarFormulario(dados: { nome: string; telefone: string; area: string; mensagem: string; aceite: boolean }): Record<string, string>` (campo → mensagem de erro; vazio quando está tudo certo).
- O formulário tem `name="contato"`, `method="POST"`, `action="/obrigado"`, `data-netlify="true"`, `netlify-honeypot="campo-extra"` e o campo oculto `form-name`.
  - Campos: `nome`, `telefone`, `area` (as 4 áreas e "Outro assunto"), `mensagem` (`maxlength=600`) e `aceite` (obrigatório).
  - Mensagens de erro: `Escreva seu nome.`, `Informe um telefone com DDD.`, `Marque que leu a política de privacidade.`
- A transição: `view-transition-name: area-{slug}` no título da `ListaAreas` e no `h1` da página da área, e `view-transition-name: logo` no logo da barra.

- [ ] **Passo 1: Testes de validação.**
  - `telefoneValido` dá true para `(55) 99188-8782`, `55991888782`, `+55 55 99188-8782` e `5599188878`, e false para `123`, `abc` e vazio.
  - `validarFormulario({nome:'',telefone:'1',area:'',mensagem:'',aceite:false})` tem as chaves `nome`, `telefone` e `aceite`.
- [ ] **Passo 2: Testes de páginas.** Para cada uma de `/areas`, `/areas/{4 slugs}`, `/sobre`, `/contato`, `/politica-de-privacidade`: há um único `h1`, a `nav[aria-label="Trilha"]` começa por "Início" e a `canonical` é igual a `https://www.lenisezanatoadvocacia.com.br` mais o caminho. Além disso:
  - `/areas/familia` tem links para as outras 3 áreas e para `/contato#formulario`;
  - `/sobre` contém a frase `Com 14 anos de experiência na área jurídica` e o texto `OAB/RS 96.533`;
  - `/obrigado` tem `meta[name=robots][content*=noindex]`;
  - `/nao-existe` (no preview) mostra "Página não encontrada".
- [ ] **Passo 3: Testes do formulário.** Enviar vazio não navega, mostra as 3 mensagens e põe o foco no `#nome`. O `form` tem `action="/obrigado"` e `data-netlify="true"`. Com o JS desligado, o `form` continua com `method=post`.
- [ ] **Passo 4:** Rodar e ver falhar. Implementar. `formulario.ts` faz a validação no `submit` e preenche os `aria-describedby`; sem JS, valem os `required` do HTML. O texto do Sobre vem de `Textos/Página_Sobre.txt`, copiado sem mudanças para `src/content/paginas/sobre.md`.
- [ ] **Passo 5:** Rodar e ver PASS. Fazer o commit `feat: páginas internas, trilha e formulário`.

### Tarefa 10: Fotos provisórias e print do mapa

**Arquivos:**
- Criar no Drive: `Fotos/banco-de-imagens/{faixa-inicio,retrato-lenise,area-previdenciario,area-consumidor,area-familia,area-trabalhista}.jpg` e `Fotos/banco-de-imagens/CREDITOS.md`
- Criar no repositório: as mesmas fotos em `src/assets/fotos/`, mais `src/assets/mapa/mapa-celular.png` (4:3) e `mapa-desktop.png` (16:9), e `src/components/Foto.astro` e `src/components/Mapa.astro`
- Testar: `tests/dist/imagens.test.ts`

**Interfaces:**
- Produz:
  - `<Foto nome="area-familia" alt proporcao="4/3|4/5|3/2" prioridade?={boolean} />`, que usa `<Picture formats={['avif','webp']} widths={[360,560,800,1200,1600]}>` e `loading` em `eager` com `fetchpriority="high"` só quando `prioridade`;
  - `<Mapa />`, que usa `<picture>` com os dois recortes e um link para `escritorio.perfilGoogle ?? rota`, com o texto "Como chegar".

- [ ] **Passo 1: Baixar as fotos.** Pelo Chrome, abrir a página de cada foto da tabela da seção 5 do design e confirmar a "Unsplash License" e o nome do autor. Baixar em tamanho grande (largura de 2400 px), salvar com o nome fixo, recortar já na proporção de uso (faixa 3:2, retrato 4:5, áreas 3:2) e preencher o `CREDITOS.md` (link, autor, licença e onde aparece). Copiar para `src/assets/fotos/`.
- [ ] **Passo 2: Fazer o print do mapa.** Abrir no Chrome o perfil do Google (ou, sem ele, o endereço no Google Maps) e capturar os dois recortes com o pino visível e com o logotipo e os créditos do Google na imagem. Salvar em `src/assets/mapa/`.
- [ ] **Passo 3: Teste sobre `dist`.** Toda `<img>` de todas as páginas tem `alt` não vazio, ou `alt=""` com `aria-hidden` quando é decorativa. Toda `<img>` tem `width` e `height`. Abaixo da dobra, as imagens têm `loading="lazy"`, e na página inicial `faixa-inicio` não é `eager`. Existem arquivos `.avif` e `.webp` em `dist/_astro`.
- [ ] **Passo 4:** Ligar `Foto` e `Mapa` nas seções. Rodar `npm run build` e `npm run test:dist` e ver PASS. Fazer o commit `feat: fotos provisórias e mapa`.

### Tarefa 11: Banner de cookies, GA4 e eventos

**Arquivos:**
- Criar: `src/components/BannerCookies.astro`, `src/lib/consentimento.ts`, `src/scripts/analytics.ts`
- Testar: `tests/unit/consentimento.test.ts`, `tests/e2e/cookies.spec.ts`

**Interfaces:**
- Produz:
  - `type Consentimento = 'aceito' | 'recusado' | null`, com `lerConsentimento(armazem: Storage): Consentimento` e `salvarConsentimento(armazem: Storage, valor: 'aceito' | 'recusado'): void` (chave `lz-consentimento`);
  - `export function carregarGA(id: string): void`, chamada só com `'aceito'` e com `PUBLIC_GA4_ID` definido; sem o ID, não faz nada;
  - um delegado de clique para `[data-evento]` que chama `gtag('event', nome)` quando o GA está carregado, mais `generate_lead` em `/obrigado`;
  - o link "Preferências de cookies" no rodapé reabre o banner.

- [ ] **Passo 1: Testes unitários.** Com um `Storage` falso: `lerConsentimento` dá null quando está vazio, dá `'aceito'` depois de salvar e dá null quando há um valor inválido.
- [ ] **Passo 2: Testes no Playwright** (build com `PUBLIC_GA4_ID=G-TESTE000`, interceptando `**/*googletagmanager*` e `**/*google-analytics*`):
  - sem resposta, nenhum pedido sai;
  - depois de "Recusar" e de recarregar, nenhum pedido sai;
  - depois de "Aceitar", sai um pedido para `googletagmanager.com/gtag/js?id=G-TESTE000`.
  
  Os botões "Aceitar" e "Recusar" têm a mesma largura e pelo menos 44 px de altura.
- [ ] **Passo 3:** Rodar e ver falhar. Implementar com o Consent Mode v2 começando em `denied`. Rodar e ver PASS. Fazer o commit `feat: consentimento de cookies e GA4`.

### Tarefa 12: Arquivos para buscadores, imagens de compartilhamento e favicon

**Arquivos:**
- Criar: `public/robots.txt`, `scripts/gerar-og.mjs`, `src/assets/og/modelo.svg`, `scripts/gerar-favicon.mjs`, `public/favicon.svg`, `public/favicon.ico`, `public/apple-touch-icon.png`, `public/icon-192.png`, `public/icon-512.png`, `public/site.webmanifest`
- Modificar: `astro.config.mjs` (integração `@astrojs/sitemap` com `filter`, que tira `/obrigado` e `/404`) e `package.json` (`prebuild` roda os dois scripts)
- Testar: `tests/dist/seo.test.ts`

**Interfaces:**
- `gerar-og.mjs` gera `public/og/{inicio,areas,previdenciario,consumidor,familia,trabalhista,sobre,contato}.png` em 1200 × 630, com fundo `#33421f`, o logo `Negativo_Oliva` e o título em creme, mantendo o conteúdo no centro (área segura de 630 × 630). Usa sharp com SVG e as fontes do Fontsource embutidas como base64.

- [ ] **Passo 1: Mostrar ao Carlos antes de aplicar.** Gerar o favicon (proposta da seção 13 do design) e a OG da página inicial, abrir os dois no navegador, mostrar e esperar a aprovação.
- [ ] **Passo 2: Testes sobre `dist`.**
  - Todos os `<title>` são diferentes entre si.
  - Toda página indexável tem `meta description` com 70 a 160 caracteres, uma única `canonical` (que começa por `https://www.lenisezanatoadvocacia.com.br`) e `og:image` com URL absoluta.
  - O sitemap lista exatamente 9 URLs (início, áreas, as 4 áreas, sobre, contato e política), sem `obrigado`.
  - O `robots.txt` contém `Sitemap: https://www.lenisezanatoadvocacia.com.br/sitemap-index.xml` e `Disallow: /obrigado`.
  - Todo JSON-LD é JSON válido.
  - Cada página tem um único `h1` e nenhum `h3` antes de um `h2`.
  - `/areas` tem JSON-LD do tipo `ItemList` com 4 itens, na ordem oficial.
- [ ] **Passo 3:** Rodar e ver falhar. Implementar. Rodar `npm run build` e `npm run test:dist` e ver PASS. Fazer o commit `feat: sitemap, robots, imagens de compartilhamento e favicon`.

### Tarefa 13: Netlify (sem publicar)

**Arquivos:**
- Criar: `netlify.toml`, `PUBLICACAO.md`
- Testar: `tests/unit/netlify.test.ts`

- [ ] **Passo 1: Testes, lendo `netlify.toml` com `smol-toml`.**
  - `build.command === 'npm run build'`, `build.publish === 'dist'` e `build.environment.NODE_VERSION === '24'`.
  - Há um redirect de `https://lenisezanatoadvocacia.com.br/*` para `https://www.lenisezanatoadvocacia.com.br/:splat` com `status 301` e `force true`.
  - O bloco de headers `for = "/*"` contém `Content-Security-Policy` (com `default-src 'self'`, `frame-ancestors 'none'`, `form-action 'self'` e `https://www.googletagmanager.com` em `script-src`), `Strict-Transport-Security = "max-age=31536000; includeSubDomains"`, `X-Content-Type-Options = "nosniff"`, `Referrer-Policy = "strict-origin-when-cross-origin"` e uma `Permissions-Policy` com `camera=()`.
  - `/_astro/*` tem `Cache-Control = "public, max-age=31536000, immutable"`.
- [ ] **Passo 2:** Rodar e ver falhar. Escrever o `netlify.toml`. Conferir que a CSP não bloqueia os scripts em linha do Astro: preferir que o Astro gere os scripts como arquivos externos (`vite.build.assetsInlineLimit: 0`). Se ainda sobrar JSON-LD em linha, ele não é script executável e não precisa de liberação. Rodar e ver PASS.
- [ ] **Passo 3:** Escrever `PUBLICACAO.md` com os 8 passos da seção 11 do design, em português simples, incluindo os registros de DNS (o apex com o `A`/`ALIAS` da Netlify e o `www` com `CNAME` para o site `.netlify.app`), como ativar o aviso por e-mail do formulário, onde colocar o `PUBLIC_GA4_ID` e a verificação do Search Console por TXT.
- [ ] **Passo 4:** Fazer o commit `chore: configuração da Netlify e passo a passo de publicação`.

### Tarefa 14: Verificação final e entrega para aprovação

**Arquivos:**
- Criar: `tests/e2e/acessibilidade.spec.ts`, `docs/boas-praticas.md`, `docs/lighthouse.md`

- [ ] **Passo 1: Testes de acessibilidade e de layout em todas as rotas, nos projetos `celular` e `desktop`.**
  - O `AxeBuilder` não encontra nenhuma violação `serious` ou `critical`.
  - Em 360 × 740, `document.documentElement.scrollWidth <= 360`.
  - Com `reducedMotion: 'reduce'`, nenhum elemento tem `animation-name` diferente de `none` (`getComputedStyle`).
  - Tab a partir do topo leva primeiro a "Pular para o conteúdo".
- [ ] **Passo 2:** Rodar `npm run test:e2e` e corrigir até ter PASS.
- [ ] **Passo 3: Lighthouse mobile.** Rodar `npx lighthouse http://localhost:4321{rota} --preset=perf --form-factor=mobile --output=json,html --output-path=lighthouse/{nome}` e também com `--only-categories=accessibility,best-practices,seo`, em todas as rotas. Registrar em `docs/lighthouse.md` as notas e os números de LCP, CLS e TBT. Metas: LCP < 2,5 s, CLS < 0,1 e TBT < 200 ms, este último como aproximação do INP, já que o Lighthouse de laboratório não mede INP. Corrigir o que estiver fora da meta.
- [ ] **Passo 4: Lista das boas práticas.** Escrever `docs/boas-praticas.md` com os 34 itens da planilha, cada um com a situação (feito, pendente ou fora por decisão), onde está (arquivo ou página) e uma observação. Os pendentes esperados são:
  - 17 (GA4: só falta o ID);
  - 18 (foto real do time);
  - 19, 28 em parte, 33 e 34 (dependem da publicação).
- [ ] **Passo 5: Mostrar ao Carlos no navegador.** Primeiro no celular (390 px), percorrendo a página inicial, uma área, o contato e o menu. Depois no desktop (1280 px). Entregar junto `docs/boas-praticas.md`, `docs/lighthouse.md` e `docs/textos-para-revisar.md`.
- [ ] **Passo 6:** Fazer o commit `docs: verificação final, Lighthouse e boas práticas`. Não publicar nada até o Carlos aprovar.
