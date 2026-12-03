# Lighthouse no celular: notas e números

Estes são números de **laboratório**, medidos nesta máquina (Windows, Chromium do Playwright em modo sem janela, `HeadlessChrome/159`) com o Lighthouse 13.7.0, contra o site já montado (`npm run build` com `PUBLIC_GA4_ID=G-TESTE000`, para o banner de cookies estar presente) e servido por `astro preview` em `http://localhost:4321`. O Lighthouse emula um celular com rede lenta (4G lento: 150 ms de latência, 1,6 Mbps) e processador 4 vezes mais lento, aplicado direto no navegador (`throttlingMethod: devtools`, o que o preset `perf` usa). Os números mudam de uma rodada para outra: o mesmo site já deu LCP entre 2,0 s e 3,2 s na página inicial em rodadas diferentes. Por isso, leia a ordem de grandeza e não o segundo exato.

**Os números reais vêm depois da publicação**: Search Console (relatório de Core Web Vitals) e PageSpeed Insights, com o endereço oficial no ar.

Metas combinadas: LCP abaixo de 2,5 s, CLS abaixo de 0,1 e TBT abaixo de 200 ms. O Lighthouse de laboratório não mede o INP; o TBT (tempo de bloqueio total) entra como aproximação dele.

Como foi medido, por rota (arquivos em `lighthouse/`, fora do Git; rodar `npm run build` e `npx astro preview --port 4321` e repetir os comandos abaixo gera de novo):

```
npx lighthouse http://localhost:4321{rota} --preset=perf --form-factor=mobile --output=json,html --output-path=lighthouse/{nome}-perf
npx lighthouse http://localhost:4321{rota} --form-factor=mobile --only-categories=accessibility,best-practices,seo --output=json,html --output-path=lighthouse/{nome}-auditoria
```

O Chrome comum desta máquina não abre com o Lighthouse; foi usado o `chrome-headless-shell` do Playwright (`CHROME_PATH`) com `--chrome-flags="--no-sandbox"`. A página 404 foi medida em `/404.html`, porque um endereço que não existe devolve o código 404 e o Lighthouse recusa essa resposta.

## Resultado por rota (celular)

| Rota | Desempenho | Acessibilidade | Boas práticas | SEO | LCP | CLS | TBT |
|---|---|---|---|---|---|---|---|
| `/` | 72 | 97 | 100 | 100 | 2,0 s | 0,013 | 1.730 ms |
| `/areas` | 89 | 96 | 100 | 100 | 1,6 s | 0 | 400 ms |
| `/areas/previdenciario` | 78 | 96 | 100 | 100 | 1,9 s | 0,005 | 990 ms |
| `/areas/consumidor` | 74 | 96 | 100 | 100 | 2,3 s | 0,004 | 1.200 ms |
| `/areas/familia` | 76 | 96 | 100 | 100 | 2,3 s | 0,004 | 1.060 ms |
| `/areas/trabalhista` | 78 | 96 | 100 | 100 | 1,7 s | 0,005 | 990 ms |
| `/sobre` | 77 | 97 | 100 | 100 | 1,7 s | 0,005 | 1.080 ms |
| `/contato` | 92 | 97 | 100 | 100 | 1,8 s | 0,001 | 320 ms |
| `/obrigado` | 94 | 96 | 100 | 66 | 1,6 s | 0,005 | 260 ms |
| `/politica-de-privacidade` | 89 | 96 | 100 | 100 | 1,5 s | 0,005 | 420 ms |
| 404 (`/404.html`) | 79 | 96 | 100 | 66 | 1,6 s | 0,005 | 920 ms |

Fonte dos números: `lighthouse/{nome}-perf.report.json` (desempenho, LCP, CLS, TBT) e `lighthouse/{nome}-auditoria.report.json` (acessibilidade, boas práticas, SEO), com `{nome}` igual a `inicio`, `areas`, `previdenciario`, `consumidor`, `familia`, `trabalhista`, `sobre`, `contato`, `obrigado`, `politica` e `erro-404`.

## Metas

- **LCP abaixo de 2,5 s: atingida em todas as rotas** (de 1,5 s a 2,3 s).
- **CLS abaixo de 0,1: atingida em todas as rotas** (no máximo 0,013).
- **TBT abaixo de 200 ms: não atingida em nenhuma rota** no laboratório desta máquina (de 260 ms a 1.730 ms), que é ruidoso e inflado. Os dados reais, depois da publicação, decidem. Veja a seção sobre o TBT.

## O que foi corrigido

1. **Foto de abertura das áreas e do Sobre carregava tarde.** Nas páginas das quatro áreas e no Sobre, a foto do alto da página aparece na primeira tela do celular e era o maior elemento da tela (o LCP), mas estava marcada para carregar só quando necessário (`loading="lazy"`). O Lighthouse apontava 1,7 s a 2,1 s de espera só para começar a baixá-la, e o LCP chegava a 3,4 s e 3,8 s. A foto passou a carregar com prioridade (`loading="eager"` e `fetchpriority="high"`), só essa; as demais continuam preguiçosas (`src/components/Foto.astro`, `src/pages/areas/[slug].astro`, `src/pages/sobre.astro`). O teste `tests/dist/imagens.test.ts` agora confere exatamente quais fotos são assim.
2. **CSS bloqueava a primeira pintura.** Os estilos vinham em arquivos separados, e o navegador esperava todos antes de pintar. Passaram a vir dentro do próprio HTML (`inlineStylesheets: 'always'`; a política de segurança já aceita estilos em linha). Foi uma decisão da coordenação, com efeito no TBT descrito na seção seguinte.

Nada do visual aprovado mudou nessas duas correções.

## O que continua fora da meta: o TBT

O TBT de laboratório ficou entre 260 ms e 1.730 ms, acima dos 200 ms combinados. Esta seção reúne tudo o que se sabe sobre ele.

**Decisão sobre os estilos em linha.** Os estilos foram colocados dentro do HTML (`inlineStylesheets: 'always'` em `astro.config.mjs`) por decisão da coordenação, não por pedido da cliente. O motivo: o LCP estava fora da meta (3,4 s a 3,8 s nas áreas e no Sobre) e o CSS em arquivos separados bloqueava a primeira pintura (o Lighthouse estimava 880 ms). Com o CSS em linha o LCP ficou entre 1,5 s e 2,3 s, mas o TBT numérico subiu: com o primeiro texto aparecendo mais cedo (FCP de 1,0 s a 1,7 s), o trabalho de layout cai depois do primeiro pintar e passa a contar. Antes da mudança, o TBT era de cerca de 270 ms a 370 ms em `/` e `/areas`. O visual não muda, e desfazer é uma linha: remover `inlineStylesheets` de `astro.config.mjs`. Medidas posteriores sem os estilos em linha, mas com a foto eager: `/` LCP 2,9 s e TBT 620 ms; `/areas/previdenciario` 2,6 s e 380 ms; `/sobre` 2,3 s e 300 ms. A foto eager e o CSS em linha foram medidos juntos no lote final; o efeito isolado de cada um não foi separado com rigor, e a variação entre rodadas é grande.

**Causa observada.** Quase todo o tempo bloqueado é de estilo e layout do navegador (tarefas de 600 ms a 850 ms com o processador 4 vezes mais lento), e não de JavaScript (cerca de 80 ms na página inicial). Não depende do tamanho da página: a 404 gasta quase o mesmo que a inicial. Uma página em branco com três elementos já gasta 120 ms no primeiro layout nesta máquina, e a 404 gasta cerca de 475 ms mesmo com todas as fontes trocadas por Arial. Trocar as fontes de reserva com `local()` não mudou o resultado. Pré-carregar as fontes (`rel="preload"`) baixou o TBT da 404 mas piorou o LCP da página inicial (de 2,2 s para 3,1 s a 3,2 s), e pré-carregar só a Open Sans 400 não mudou o TBT; as duas tentativas foram desfeitas.

**Duas medições independentes da coordenação.**

- Lighthouse em modo simulado (a rede e o processador simulados, que é o método do PageSpeed Insights), com `benchmarkIndex` de cerca de 820: `/` com LCP 0,8 s, TBT 1.000 ms e desempenho 78; `/areas/consumidor` com LCP 1,1 s, TBT 600 ms e desempenho 85.
- Chromium do Playwright com processador 4 vezes mais lento pelo CDP, sem limitar a rede, observando tarefas longas por 6 s depois do carregamento: `/` bloqueia cerca de 190 ms no total (duas tarefas longas, de cerca de 170 ms e 120 ms). O resultado é o mesmo com movimento reduzido e com as fontes da web bloqueadas. `/404.html` varia de 0 a 470 ms entre rodadas.

**Conclusão.** O TBT de laboratório nesta máquina é ruidoso e inflado. Quem decide são os dados reais depois da publicação (Search Console e PageSpeed Insights). Se mesmo assim o INP de campo mostrar problema, o caminho é reduzir o trabalho de layout, e isso pode mexer no visual, o que seria uma decisão da cliente.

## Outras notas dos relatórios

- **Acessibilidade (96 a 97):** a única falha é o contraste do texto branco de 19 px, peso 600, sobre o laranja `#ff5614` (3,18 para 1; o Lighthouse e o axe pedem 4,5 para 1 para esse tamanho). Decisão da cliente em 3/12/2026: o botão fica como está (a cliente viu as alternativas, peso 700 e laranja `#D4400A`, e manteve o visual aprovado). Aparece em "Agendar consulta", "Como chegar" e "Aceitar" (banner de cookies).
- **SEO 66 em `/obrigado` e na 404:** esperado. As duas páginas têm `noindex` de propósito (a de obrigado é só de confirmação e a 404 não deve entrar no Google), e o Lighthouse desconta "página impedida de ser indexada".
- **Boas práticas 100** em todas as rotas.
