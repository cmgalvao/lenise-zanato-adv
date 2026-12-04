# Site de produção de Lenise Zanato Advocacia: documento de design

Versão 1, 2 de dezembro de 2026. Resume o que foi decidido na conversa a partir de `PROMPT-implementacao-site.md`. Quando um ponto foi decisão minha, e não do Carlos, está marcado como **[minha decisão]**.

## 1. Intenção

O objetivo é transformar a demonstração aprovada (`Site/Lenise-Zanato-site-versao-B.html`) no site real do escritório, em www.lenisezanatoadvocacia.com.br. Quem chega ao site, quase sempre pelo celular e a partir de uma busca no Google em Frederico Westphalen e região, precisa:

1. entender em poucos segundos quem é a Lenise e com quais áreas ela trabalha;
2. sentir que o atendimento é claro e humano;
3. entrar em contato pelo formulário, pelo WhatsApp, pelo telefone ou pelo e-mail.

O site precisa parecer feito sob medida, e não um modelo pronto. Também precisa respeitar o Provimento 205/2021 da OAB e a LGPD.

**Sucesso:** contatos chegando por formulário e WhatsApp e o escritório aparecendo nas buscas locais pelas quatro áreas. No celular, o Lighthouse precisa dar LCP abaixo de 2,5 s, CLS abaixo de 0,1 e INP abaixo de 200 ms. As 34 boas práticas da planilha precisam estar cumpridas ou ter a pendência explicada.

## 2. Objetivos, não-objetivos e antiobjetivos

**Objetivos**
- Site estático, *mobile first* a partir de 360 px, fiel à demonstração com as mudanças aprovadas.
- Uma página por área de atuação, para o SEO local.
- Formulário curto, WhatsApp, telefone e e-mail como canais de conversão, todos medidos.
- Fotos fáceis de trocar quando chegarem as reais: basta substituir o arquivo.
- Tudo pronto para a Netlify. A publicação só acontece depois da aprovação.

**Não-objetivos (fora desta versão)**
- Blog, outros idiomas, chat, área do cliente e agendamento com calendário.
- Fotos reais e retrato da Lenise. Ficam como provisórias até chegarem.
- Uso de um CMS. Os textos ficam no código e nos arquivos de dados.

**Antiobjetivos (o que seria um fracasso, mesmo funcionando)**
- Parecer um modelo de advocacia genérico, com martelo, balança dourada, aperto de mão ou banco de imagens com pessoas que pareçam a equipe.
- Laranja em bloco ou fundo, ou laranja como texto ou ícone sobre fundo claro.
- Qualquer promessa de resultado, preço, depoimento ou divulgação de casos ganhos.
- Animações que travem a rolagem no celular ou que ignorem o "reduzir movimento".
- Carregar Google Analytics, fontes do Google ou mapa incorporado antes do consentimento, ou sem necessidade.
- Colocar a pasta `Dominio/` ou qualquer credencial no repositório.

## 3. Restrições

- **Marca:** README e tokens de `Design System/fonte/`. As cores seguem a regra 60/30/10, e o laranja vale como teto, não como meta. Laranja só aparece em botões, botões de destaque e detalhes pequenos sobre o verde. Sobre o laranja, o texto é branco, com pelo menos 19 px em negrito. Sobre o verde, o texto vai em Cream Field; nos painéis claros, em Soil Brown. Os cantos são retos, sem sombras.
- **Tipografia:** Gelasio nos títulos, Open Sans no texto, Vazirmatn Medium só no nome gigante do topo e Fira Code Medium só na linha "ADVOCACIA".
- **Logotipo:** usar só os arquivos de `Design System/assets/Logos/`, que são idênticos aos de `Logotipos/06_Lenise_Zanato_Bloco/`. Nunca recolorir, nunca usar laranja nele, nunca usar a sigla LZ.
- **Ícones:** os 12 ícones de `Design System/assets/Icones/`, aplicados no próprio HTML com `stroke` trocado.
- **Textos:** nada de emojis nem de exclamações. Áreas sempre nesta ordem: Previdenciário, Consumidor, Família e Trabalhista.
- **Acessibilidade:** contraste AA, foco visível, `prefers-reduced-motion`, nenhuma rolagem lateral de 360 px em diante e áreas de toque com pelo menos 44 px.
- **Projeto:** nunca abrir nem copiar a pasta `Dominio/`.

## 4. Abordagens consideradas

| Abordagem | Vantagens | Desvantagens |
|---|---|---|
| **Astro (escolhida)** | Gera páginas HTML estáticas e só manda JS onde precisa. Os componentes (cabeçalho, rodapé, Contatos) são reaproveitados. As imagens saem em AVIF e WebP responsivos pelo `astro:assets`. Tem integração de sitemap e funciona direto na Netlify. | Tem mais dependências para manter atualizadas. |
| Eleventy | Muito leve, também estático. | As imagens e o sitemap precisam de mais configuração manual, e reaproveitar os blocos é menos organizado. |
| HTML escrito à mão | Nenhuma dependência. | Repete o cabeçalho e o rodapé em todas as páginas, e o sitemap teria de ser mantido à mão. O prompt pede que ele seja gerado automaticamente. |

O Carlos escolheu o Astro.

## 5. Decisões tomadas

**Dados do escritório**
- Lenise da Silva Zanato, exibida como **OAB/RS 96.533**.
- Rua Presidente Kennedy, 909, Sala 403, Centro, Frederico Westphalen/RS, **CEP 98400-000**.
- WhatsApp e telefone são o **mesmo número**, (55) 99188-8782. Os links são `https://wa.me/5555991888782` e `tel:+5555991888782`. Na lista de Contatos ficam duas linhas: uma abre o WhatsApp e a outra faz a ligação.
- E-mail lenisezanatoadvocacia@gmail.com e Instagram @lenise_adv.
- Atendimento de **segunda a sexta, das 8h às 12h e das 13h30 às 17h30**, **presencial e online**.
- O **perfil do escritório no Google já existe**. O link ainda não foi enviado (ver a seção 13).
- No topo, a cidade aparece como "Advocacia em Frederico Westphalen/RS".

**Conversão**
- Haverá **formulário curto**, além do WhatsApp e do e-mail.
- Prazo de resposta exibido no site: **"Respondo no mesmo dia útil."**

**Visual**
- A seção da declaração ("Um problema jurídico não precisa ser um labirinto") muda de **fundo laranja para Cream Field**. O texto vai em Soil Brown e o itálico em Verde Oliva. Ela ganha um **fio de labirinto** em Verde Oliva, que vai da "Situação" à "Solução" e se endireita conforme a pessoa rola a página. Por estar num fundo claro, essa seção não tem nada em laranja. Uma faixa verde (o espaçamento da página) separa a declaração da faixa de fotos, que também é clara. **[minha decisão]**
- Ideias novas aprovadas:
  1. **Barra de agendar presa embaixo, no celular**, com um botão de WhatsApp e o botão "Agendar consulta". Logo acima vai o aviso "Respondo no mesmo dia útil".
  2. **Menu do celular em tela cheia**, em verde, com os itens numerados em Gelasio itálico e a página atual sublinhada em laranja.
  3. **Relógio com a régua do dia**, das 8h às 17h30. O intervalo do almoço aparece tracejado e um marcador laranja indica a hora atual.
  5. **Áreas que levam às páginas próprias.** Quando uma área abre, o ícone se desenha e aparece o link para a página dela.
  6. **Transição entre páginas.** O título da área desliza da lista e vira o título da página nova.
- A ideia 4 (mapa desenhado no traço da marca) foi **recusada**. No lugar dela entra um **print estático do Google Maps**.
- **Fotos sem tratamento de cor.** As fotos ficam com as cores originais, por escolha do Carlos. Isso vai contra o que o prompt pedia ("o mesmo tratamento de cor a todas as fotos"), mas vale a escolha mais recente.

**Fotos provisórias (Unsplash, licença gratuita)**

| Espaço | Arquivo no site | Foto |
|---|---|---|
| Faixa da página inicial | `faixa-inicio.jpg` | Prateleira com livros, Marcel Andrade, unsplash.com/photos/bQvmhoaryT4 |
| Faixa da página inicial, quadrado do meio | `faixa-escrivaninha.jpg` | Escrivaninha com diário e lupa, Noha Badawi, unsplash.com/photos/R2TRrQQxzzw |
| Retrato da Lenise (4:5) | `retrato-lenise.jpg` | Xícara sobre o livro, Lauren Gray, unsplash.com/photos/RnRLoMSe9i0 |
| (removida) Foto de abertura da página inicial | `lenise-abertura.jpg` | Substituída pela animação das áreas (`AnimacaoAreas.astro`). A foto provisória de banco de imagens saiu do projeto |
| Previdenciário | `area-previdenciario.jpg` | Pilha de papéis, Sharon McCutcheon, unsplash.com/photos/tn57JI3CewI |
| Consumidor | `area-consumidor.jpg` | Pilha de recibos, unsplash.com/photos/dtkbdE4YKj8 |
| Família | `area-familia.jpg` | Sol sobre a mesa de jantar, unsplash.com/photos/m2x91x7LqC8 |
| Trabalhista | `area-trabalhista.jpg` | Ferramentas no painel, Barn Images, unsplash.com/photos/t5YUoHW6zRo |

Antes de baixar, conferir na página de cada foto que a licença é a "Unsplash License" e não a Unsplash+, e anotar o nome do autor que faltar. O original fica em `Fotos/banco-de-imagens/`, com o nome acima, e os créditos em `CREDITOS.md`: link, autor, licença e onde a foto aparece.

**Projeto**
- O código fica no **disco local**, em `C:\Projetos\lenise-zanato-site` **[minha decisão sobre o caminho]**, com Git desde o primeiro commit e repositório **privado** no GitHub. Os textos, os logos e as fotos originais continuam no Drive. O site guarda cópias dos arquivos que usa.

## 6. Estrutura de páginas

As URLs ficam sem barra no fim (`trailingSlash: 'never'`) **[minha decisão]**. A canonical de cada página é `https://www.lenisezanatoadvocacia.com.br` seguido do caminho.

| URL | H1 | Conteúdo | Schema |
|---|---|---|---|
| `/` | "Direito explicado com clareza, para você decidir com segurança." | Topo com o nome gigante, abertura com o relógio e os botões, faixa de fotos, declaração, "Como funciona" (4 colunas), áreas (lista que abre, com link), resumo do Sobre, 5 dúvidas frequentes e contato (Contatos, relógio, mapa e link para o formulário) | `LegalService` + `Attorney`, `FAQPage`, `WebSite` |
| `/areas` | "Áreas de atuação" | Índice das 4 áreas, cada uma com ícone, resumo e link | `BreadcrumbList`, `ItemList` |
| `/areas/previdenciario` (e `consumidor`, `familia`, `trabalhista`) | "Direito Previdenciário" etc. | Foto da área, o texto oficial de `Textos_Areas_Atuacao.txt`, "Situações comuns", "Documentos úteis para a consulta", 3 perguntas próprias, chamada para agendar e links para as outras áreas | `Service` ligado ao `LegalService`, `FAQPage`, `BreadcrumbList` |
| `/sobre` | "Lenise Zanato" | O texto de `Página_Sobre.txt` sem mudar nenhuma frase (só a divisão em parágrafos pode mudar), o retrato em 4:5 e um quadro com inscrição, formação e atendimento | `Person`/`Attorney`, `BreadcrumbList` |
| `/contato` | "Contato" | Formulário, Contatos, relógio, print do mapa com "Como chegar" e o aviso do prazo | `BreadcrumbList`, `ContactPage` |
| `/obrigado` | "Mensagem recebida" | Confirmação do envio, o prazo de resposta, um link para o WhatsApp e a volta para o início. Leva `noindex` e não entra no sitemap | — |
| `/politica-de-privacidade` | "Política de privacidade" | LGPD: quais dados são coletados (formulário, cookies do GA4), para quê, onde ficam (Netlify, Google), por quanto tempo, os direitos do titular e o contato | `BreadcrumbList` |
| `404` | "Página não encontrada" | Uma frase curta e links para o início, as áreas e o contato | — |

**Títulos e descrições (proposta inicial, revisável):**
- Início: "Lenise Zanato Advocacia | Advogada em Frederico Westphalen/RS".
- Áreas: "Direito Previdenciário em Frederico Westphalen/RS | Lenise Zanato Advocacia", e o mesmo modelo para as outras três.
- Sobre: "Sobre Lenise Zanato | Advogada em Frederico Westphalen/RS".
- Contato: "Contato e agendamento | Lenise Zanato Advocacia".
- As meta descriptions são próprias de cada página, com 140 a 160 caracteres e sem promessa de resultado.

**Navegação:** o menu tem Início, Áreas (com as 4), Sobre, Dúvidas (âncora na página inicial) e Contato. As páginas internas têm trilha de navegação (*breadcrumbs*) visível. Cada página de área tem links para as outras três e para o contato.

## 7. Arquitetura técnica

- **Astro** na versão estável mais recente, gerando um site 100% estático. Nada de React ou de outro framework de interface: os comportamentos são feitos em TypeScript puro, em scripts pequenos.
- **Uma única fonte para os dados:** o arquivo `src/data/escritorio.ts` guarda nome, OAB, endereço, CEP, telefone, links, horários, e-mail, Instagram, link do perfil no Google e coordenadas. O cabeçalho, o rodapé, os Contatos, o relógio, o schema e as metatags leem todos daí.
- **Textos** em `src/content/` (coleções do Astro em Markdown): áreas, perguntas frequentes e política. Os textos que eu escrever levam um aviso de revisão no próprio arquivo (`revisar: true`) e entram numa lista para o Carlos.
- **Fotos** em `src/assets/fotos/`, com os nomes fixos da tabela da seção 5, usadas com `<Picture>` em AVIF e WebP e vários tamanhos (`widths`). A faixa e a foto da área carregam com `loading="lazy"`, exceto o que estiver acima da dobra. Trocar uma foto é só substituir o arquivo, com o mesmo nome e a mesma proporção.
- **Fontes servidas pelo próprio site,** com os pacotes do Fontsource: só os pesos usados, só o subconjunto `latin` e `font-display: swap`. Gelasio e Open Sans são pré-carregadas. Vazirmatn e Fira Code entram só na página inicial, onde ficam o nome gigante e a linha "ADVOCACIA". Fallbacks com métricas ajustadas (`size-adjust`) evitam saltos de layout. **[minha decisão: tira o Google Fonts, por desempenho, CSP e LGPD]**
- **CSS:** os tokens de `tokens.json` viram variáveis CSS globais, partindo da demonstração. Os estilos ficam junto de cada componente.
- **Transição entre páginas:** View Transitions nativas entre documentos (`@view-transition { navigation: auto; }`), com `view-transition-name` no título da área e no logo da barra. Não há roteador em JS. Os navegadores sem suporte trocam de página normalmente, e com "reduzir movimento" a transição fica desligada. **[minha decisão: mais leve que o ClientRouter do Astro e não quebra os scripts nem a medição de páginas]**

## 8. Comportamentos

- **Nome gigante e a linha "ADVOCACIA":** iguais à demonstração. O nome é ajustado à largura com um script, e a entrada (as palavras sobem e depois o fio se desenha) acontece uma vez e respeita o "reduzir movimento". Só na página inicial. As páginas internas usam a barra com o logotipo em uma linha.
- **Barra de cima (desktop):** igual à demonstração. Aparece quando o nome gigante sai da tela e tem o logo em uma linha, o menu e o botão de agendar. Nas páginas internas, fica sempre visível.
- **Barra de agendar embaixo (celular, até 768 px):**
  - Tem um botão de WhatsApp de 48 × 48 px e o botão "Agendar consulta" em laranja, com texto branco de 19 px em negrito.
  - Acima dos botões fica o aviso "Respondo no mesmo dia útil", com um marcador laranja sobre o verde.
  - Some quando o formulário ou a lista de Contatos do rodapé estão na tela (via IntersectionObserver).
  - Respeita a área segura dos celulares (`env(safe-area-inset-bottom)`), e o corpo da página ganha uma margem embaixo para que ela não cubra o conteúdo.
- **Menu do celular:** um `<dialog>` em tela cheia, verde. O botão tem `aria-expanded`, o foco fica preso dentro do menu, a tecla Esc fecha e o foco volta ao botão. A página atual leva `aria-current` e o sublinhado laranja.
- **Relógio com a régua:** usa o horário de Brasília (`America/Sao_Paulo`). Os estados e as mensagens são:
  - aberto (8h–12h e 13h30–17h30): "Atendimento aberto agora, até as 12h" ou "até as 17h30";
  - almoço (12h–13h30): "Intervalo do almoço. O atendimento volta às 13h30.";
  - antes das 8h: "O atendimento começa às 8h.";
  - depois das 17h30, ou no sábado e domingo: "Fora do horário. Deixe sua mensagem e retorno no próximo dia útil."
  
  O ponto "aberto agora" fica laranja só quando está aberto. O relógio atualiza a cada 30 s. Ele não sabe dos feriados, e isso fica registrado aqui como limitação.
- **Fio de labirinto:** é um SVG com o traço dos ícones (cantos retos). Enquanto a seção cruza a tela, um script passivo com `requestAnimationFrame` interpola o traçado do labirinto até a linha reta. Com "reduzir movimento", o fio já aparece reto. Ele tem `aria-hidden` e as palavras "Situação" e "Solução" são texto de verdade.
- **Colunas do "Como funciona":** iguais à demonstração. Sobem uma vez ao entrar na tela.
- **Áreas (lista que abre):** usa `<details>`, como na demonstração. Ao abrir, o ícone se desenha com `stroke-dashoffset` e aparece o link "Ver a página de [área]".
- **Perguntas frequentes:** usa `<details>`. O texto das respostas fica no HTML, para os buscadores lerem.
- **Mapa:** um print estático do Google Maps com o pino do escritório, em dois recortes (4:3 no celular e 16:9 no desktop), em AVIF/WebP. A marca e os créditos do Google ficam visíveis, sem recolorir. A moldura segue o estilo do site: cantos retos e um fio de 1 px. A imagem e o botão "Como chegar" levam ao perfil do escritório no Google. Sem o link do perfil, levam a uma rota do Google Maps para o endereço. O print é feito no Google Maps a partir do perfil, e o arquivo vai para `src/assets/mapa/`.

## 9. Formulário (Netlify Forms)

- **Campos:**
  - Nome (obrigatório).
  - Telefone ou WhatsApp (obrigatório, com máscara leve e validação de 10 a 11 dígitos).
  - Área: um seletor com as 4 áreas e "Outro assunto".
  - Mensagem curta (opcional, até 600 caracteres).
  - Caixa obrigatória: "Li e concordo com a política de privacidade", com link para a política.
- **Anti-spam:** um campo-armadilha escondido (`netlify-honeypot`) mais o filtro de spam que a própria Netlify já aplica.
- **Validação:** feita no navegador, com mensagens em português ligadas a cada campo por `aria-describedby` e o foco indo para o primeiro erro. Os rótulos ficam sempre visíveis.
- **Envio:** é um POST normal (sem JS obrigatório), com `action="/obrigado"`. O aviso por e-mail para lenisezanatoadvocacia@gmail.com é configurado no painel da Netlify, e isso está no passo a passo.
- **Limite:** o formulário só pode ser testado de verdade depois da primeira publicação, porque a Netlify só reconhece o formulário quando o site está no ar. Fica registrado.
- **Para onde vão os botões:**
  - "Agendar consulta" leva a `/contato#formulario`.
  - Na abertura da página inicial, o botão principal "Agendar consulta" continua, e o link de texto "Entenda como funciona" também. Embaixo deles entra uma linha nova: "Ou fale pelo WhatsApp, (55) 99188-8782. Respondo no mesmo dia útil." **[minha decisão; é uma mudança na demonstração, que vai ser mostrada na primeira prévia]**

## 10. SEO, compartilhamento e medição

- **Schema (JSON-LD):** `LegalService` com:
  - nome, endereço (`PostalAddress` com CEP), `telephone`, `email` e `url`;
  - `openingHoursSpecification` com dois intervalos de segunda a sexta (08:00–12:00 e 13:30–17:30);
  - `areaServed` com Frederico Westphalen e a região do Médio Alto Uruguai, mais atendimento online;
  - `hasMap` e `sameAs`, com o perfil do Google e o Instagram;
  - `geo`, com as coordenadas do perfil;
  - `founder`/`employee`: uma `Person` com `jobTitle` "Advogada", o número da OAB em `identifier` e `alumniOf` (URI, IMED).
  
  Além disso: `FAQPage` na página inicial e nas áreas, `BreadcrumbList` nas páginas internas e `Service` em cada área.
- **Sitemap:** `@astrojs/sitemap`, sem `/obrigado` e sem a 404. O `robots.txt` libera tudo, bloqueia `/obrigado` e aponta para o sitemap.
- **Imagem de compartilhamento:** 1200 × 630 px, gerada no build com `sharp` a partir de um SVG de modelo. O fundo é Verde Oliva, com o logotipo `Negativo_Oliva` e o título da página em Gelasio, em creme. Há uma versão para cada página principal. O conteúdo importante fica no centro, por causa do recorte quadrado do WhatsApp. **[minha decisão]** Toda página tem Open Graph e Twitter Card.
- **Cookies e GA4:**
  - O banner de cookies é próprio e leve, com os botões "Aceitar" e "Recusar" do mesmo tamanho e um link para a política. A escolha fica salva em `localStorage`.
  - O GA4 (`gtag.js`) só carrega depois do "Aceitar", com o Consent Mode v2 começando em "negado".
  - Eventos: `clique_whatsapp`, `clique_telefone`, `clique_email`, `clique_instagram`, `clique_como_chegar` e `generate_lead`, este último na visualização de `/obrigado`.
  - O link "Preferências de cookies" fica no rodapé.
- **Search Console:** verificação pelo registro TXT no DNS do domínio, de preferência, ou por uma metatag. As duas formas estão no passo a passo.

## 11. Netlify (preparado, sem publicar)

- **`netlify.toml`:**
  - build com `npm run build`, publicação da pasta `dist` e Node na versão LTS fixada;
  - redirecionamento 301 de `lenisezanatoadvocacia.com.br/*` para `https://www.lenisezanatoadvocacia.com.br/:splat`, e do subdomínio `*.netlify.app` para o domínio, depois da publicação;
  - a 404 personalizada.
- **Cabeçalhos de segurança:**
  - `Content-Security-Policy`: `default-src 'self'`; os scripts liberam só os do site e os do Google Tag Manager e do Google Analytics; `connect-src` para os domínios do GA4; `img-src 'self' data:` e os do GA; `form-action 'self'`; `frame-ancestors 'none'`; `base-uri 'self'`;
  - `Strict-Transport-Security: max-age=31536000; includeSubDomains`, deixando o *preload* para depois;
  - `X-Content-Type-Options: nosniff`;
  - `Referrer-Policy: strict-origin-when-cross-origin`;
  - `Permissions-Policy` desligando câmera, microfone, geolocalização e outros recursos.
- **Cache:** `/_astro/*` e as fontes ficam com `public, max-age=31536000, immutable`. O HTML fica com `max-age=0, must-revalidate`.
- **HTTPS:** certificado automático da Netlify (Let's Encrypt).
- **Passo a passo** (`PUBLICACAO.md` no repositório):
  1. Criar o repositório privado no GitHub e enviar o código.
  2. Na Netlify, criar o site a partir do repositório.
  3. Adicionar o domínio e apontar o DNS do .com.br para a Netlify.
  4. Esperar o HTTPS ser emitido.
  5. Ativar o aviso do formulário por e-mail.
  6. Verificar o Search Console e enviar o sitemap.
  7. Colocar o ID do GA4.
  8. Atualizar o site no perfil do Google.

## 12. Textos

- **Prontos (do Carlos):** os dados, o Sobre e as quatro áreas.
- **Reaproveitados da demonstração:** o título e o subtítulo da abertura, a declaração, os 4 passos do "Como funciona" e a chamada da seção de contato.
- **A escrever, marcados para revisão:**
  - as 5 perguntas frequentes da página inicial;
  - as 3 perguntas de cada área;
  - "Situações comuns" e "Documentos úteis" de cada área;
  - a política de privacidade;
  - os textos das páginas 404 e de obrigado e do banner de cookies;
  - os títulos e as descrições de busca.
  
  Todos seguem as regras da OAB e o tom do README: "você", frases curtas, sem juridiquês e sem promessas.

## 13. Favicon

Proposta, a ser mostrada antes de aplicar: um quadrado Verde Oliva com o fio reto do logotipo em Cream Field, na altura da linha "ADVOCACIA", e o nome "Lenise" acima, só nos tamanhos em que fica legível (a partir de 48 px). No tamanho de 16–32 px fica só o fio, com um pequeno quadrado laranja na ponta, que é o marcador de chegada usado no site. Não há letra solta nem a sigla LZ. Os arquivos são `favicon.svg`, `favicon.ico` (32 px), `apple-touch-icon.png` (180 px) e os ícones do manifest em 192 e 512 px.

## 14. Verificação antes de pedir a aprovação

- Prévia local mostrada no navegador, primeiro no celular (360 px e 390 px) e depois em tablet (768 px) e desktop (1280 px e 1440 px).
- Teclado e foco percorridos em todas as páginas.
- Teste com o "reduzir movimento" ligado.
- Nenhuma rolagem lateral.
- Lighthouse mobile em todas as páginas (Performance, Acessibilidade, Boas práticas e SEO), com os números de LCP, CLS e INP (TBT como aproximação, já que o laboratório não mede INP).
- Teste de contraste com o axe.
- Schema validado no validador do schema.org.
- O HTML do formulário conferido. O envio real só pode ser testado depois da primeira publicação.
- Uma tabela das 34 boas práticas: feita, onde está ou o que ficou pendente.

## 15. Pendências do Carlos

1. O link do perfil do escritório no Google. As coordenadas saem dele.
2. O ID de medição do GA4 (`G-…`), ou criar a propriedade na hora da publicação. O site funciona sem ele até lá.
3. Contas no GitHub e na Netlify, na hora da publicação.
4. Revisar os textos marcados (`revisar: true`).
5. Aprovar o favicon, a linha nova do WhatsApp na abertura e a prévia completa.

## 16. Deixado para quem constrói

- Os tempos e as curvas das animações novas, desde que fiquem leves e no estilo da demonstração.
- A organização interna de pastas do Astro e os nomes dos componentes.
- O modelo exato da imagem de compartilhamento e do favicon, que serão mostrados antes.
- A redação final dos textos novos, que serão revisados.
