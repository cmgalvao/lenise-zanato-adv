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
- **TBT abaixo de 200 ms: não atingida em nenhuma rota** nesta máquina (de 260 ms a 1.730 ms). Veja a explicação abaixo.

## O que foi corrigido

1. **Foto de abertura das áreas e do Sobre carregava tarde.** Nas páginas das quatro áreas e no Sobre, a foto do alto da página aparece na primeira tela do celular e era o maior elemento da tela (o LCP), mas estava marcada para carregar só quando necessário (`loading="lazy"`). O Lighthouse apontava 1,7 s a 2,1 s de espera só para começar a baixá-la, e o LCP chegava a 3,4 s e 3,8 s. A foto passou a carregar com prioridade (`loading="eager"` e `fetchpriority="high"`), só essa; as demais continuam preguiçosas (`src/components/Foto.astro`, `src/pages/areas/[slug].astro`, `src/pages/sobre.astro`). O teste `tests/dist/imagens.test.ts` agora confere exatamente quais fotos são assim.
2. **CSS bloqueava a primeira pintura.** Os estilos vinham em arquivos separados, e o navegador esperava todos antes de pintar (o Lighthouse estimava 880 ms só nisso). Passaram a vir dentro do próprio HTML (`inlineStylesheets: 'always'` em `astro.config.mjs`; a política de segurança já aceita estilos em linha). O primeiro texto aparece em cerca de 1,0 s a 1,7 s.

Nada do visual aprovado mudou nessas duas correções.

## O que continua fora da meta: o TBT

O TBT ficou entre 260 ms e 1.730 ms. A causa que apareceu nas análises:

- Quase todo o tempo bloqueado é de **estilo e layout do navegador** (de 600 a 850 ms numa tarefa só, com o processador 4 vezes mais lento), e não de JavaScript. O JavaScript da página inicial soma cerca de 80 ms nessa mesma emulação.
- Não depende do tamanho da página: a página 404, com 167 objetos, gasta quase o mesmo que a página inicial. Medido à parte com a mesma emulação, uma página em branco com três elementos já gasta 120 ms só no primeiro layout nesta máquina; a 404 inteira gasta cerca de 475 ms mesmo com todas as fontes trocadas por Arial.
- Quando o primeiro texto aparece mais cedo (efeito da correção 2), esse trabalho cai depois do primeiro pintar e passa a contar no TBT. Por isso o TBT da primeira versão (cerca de 270 ms a 370 ms na página inicial e em `/areas`) subiu enquanto o LCP desceu. O LCP é a métrica que o Google usa de fato nos Core Web Vitals, e ele melhorou.

Tentativas que não ajudaram, e foram desfeitas: pré-carregar as fontes (`rel="preload"`) baixou o TBT da página 404 mas piorou o LCP da página inicial (de 2,2 s para 3,1 s a 3,2 s), e pré-carregar só a Open Sans 400 não mudou o TBT. As fontes de reserva com `local()` não são a causa (trocá-las não mudou o layout).

O que vem a seguir: confirmar com dados reais (INP e LCP de campo no Search Console e no PageSpeed Insights, depois da publicação). O site tem pouquíssimo JavaScript, então o INP real tende a ser bom; se mesmo assim o dado de campo mostrar problema, o caminho é reduzir o trabalho de layout, e isso pode mexer no visual, o que seria uma decisão da Lenise.

## Outras notas dos relatórios

- **Acessibilidade (96 a 97):** a única falha é o contraste do texto branco de 19 px, peso 600, sobre o laranja `#ff5614` (3,18 para 1; o Lighthouse e o axe pedem 4,5 para 1 para esse tamanho). Cor e peso fazem parte do visual aprovado e não foram mexidos; é uma decisão da Lenise. Aparece em "Agendar consulta", "Como chegar" e "Aceitar" (banner de cookies).
- **SEO 66 em `/obrigado` e na 404:** esperado. As duas páginas têm `noindex` de propósito (a de obrigado é só de confirmação e a 404 não deve entrar no Google), e o Lighthouse desconta "página impedida de ser indexada".
- **Boas práticas 100** em todas as rotas.
