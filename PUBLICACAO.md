# Como publicar o site da Lenise Zanato Advocacia

Este guia leva o site do computador até o endereço `https://www.lenisezanatoadvocacia.com.br`. Siga os passos na ordem. Nada foi publicado ainda.

Os dados de acesso do domínio ficam com o Carlos. Não escreva senhas neste arquivo nem no código.

## Fluxo de trabalho: homologação no GitHub, publicação oficial na Netlify

Todo envio para a branch `main` do repositório `https://github.com/cmgalvao/lenise-zanato-adv` (público) publica uma **versão de homologação** no GitHub Pages, em `https://cmgalvao.github.io/lenise-zanato-adv/`. A Lenise revisa e aprova ali. O repositório também é o backup do código. A publicação oficial na Netlify vem depois da aprovação e não tem nenhuma das limitações abaixo.

A homologação é montada por `.github/workflows/homologacao.yml` e usa `scripts/homologacao.mjs`. Diferenças em relação ao site oficial:

- Fica numa subpasta (`/lenise-zanato-adv`), e o script ajusta os links.
- Leva `noindex` e `robots.txt` com `Disallow: /`, para o Google não listar texto em revisão.
- Não tem Google Analytics: a build do GitHub não recebe `PUBLIC_GA4_ID`. O ID só entra na Netlify, passo 7.
- O formulário não envia (o GitHub Pages não tem Netlify Forms). A página mostra um aviso no formulário.
- Os cabeçalhos de segurança e de cache do `netlify.toml` não valem no GitHub Pages.

Uma vez só, no GitHub: em **Settings**, **Pages**, escolha **Source: GitHub Actions**. Depois disso, cada `git push` na `main` publica sozinho; acompanhe em **Actions**.

Regra para não vazar nada: o repositório é público, então nunca coloque senhas, dados de acesso ou a pasta `Dominio/` nele.

## Antes de começar

Veja a lista "Pendências antes de publicar" no fim deste guia. Algumas coisas dependem de respostas da Lenise.

## 1. Enviar o código ao repositório do GitHub

O repositório é a pasta do site guardada na internet. A Netlify lê o código dali.

1. O repositório já existe: `https://github.com/cmgalvao/lenise-zanato-adv` (público, por causa do plano gratuito do GitHub). A Netlify consegue ler repositório público.
2. Não marque a criação de README nem de outros arquivos.
3. A branch publicada é a `main`, e ela precisa conter o site. Hoje o site está na branch `site-v1`, então junte a `site-v1` à `main` antes de enviar (`git checkout main`, depois `git merge site-v1`). Confira que a `main` tem o `package.json`.
4. No computador, dentro da pasta do site, envie o código com os comandos que o GitHub mostra na página do repositório novo. Eles começam com `git remote add origin` e terminam com `git push`. Atenção: não rode `git branch -M main` estando em outra branch, porque isso renomeia a branch em que você está. Rode esse comando só depois de `git checkout main`.
5. Atualize a página do GitHub. Os arquivos devem aparecer.

## 2. Criar o site na Netlify a partir do repositório

1. Entre na Netlify e clique em **Add new project**, depois em **Import an existing project**.
2. Escolha **GitHub** e autorize o acesso ao repositório do site.
3. Selecione o repositório. A Netlify lê o arquivo `netlify.toml` e já preenche tudo: comando `npm run build`, pasta `dist` e Node 24. Não mude nada. Confira que a **Production branch** (branch de produção) é `main`.
4. Clique em **Deploy**. Em poucos minutos o site abre num endereço provisório, do tipo `NOME-DO-SITE.netlify.app`. Anote o nome do site.

## 3. Adicionar o domínio e apontar o DNS

O DNS é a lista que diz à internet onde fica cada endereço. Aqui você vai dizer que o domínio `.com.br` agora aponta para a Netlify.

Na Netlify, abra **Domain management**, clique em **Add a domain** e digite `lenisezanatoadvocacia.com.br`. Depois escolha `www.lenisezanatoadvocacia.com.br` como **domínio principal** (primary domain). O endereço sem www então redireciona para o www.

Há dois jeitos de apontar o DNS no Registro.br. Escolha um.

**Opção A (recomendada): editar a zona no Registro.br, em modo avançado.** Você continua com o DNS no Registro.br e só acrescenta dois registros. É a opção mais simples de desfazer.

1. Entre no Registro.br e abra o domínio.
2. Em DNS, escolha **Editar zona** e ative o **modo avançado**.
3. Crie estes registros:
   - Domínio sem www (`lenisezanatoadvocacia.com.br`): tipo `A`, apontando para o endereço que a Netlify mostrar no painel. Hoje é `75.2.60.5`, mas vale o que o painel mostrar. Se o provedor de DNS aceitar `ALIAS` ou `ANAME`, pode usar um deles apontando para `NOME-DO-SITE.netlify.app`.
   - `www`: tipo `CNAME`, apontando para `NOME-DO-SITE.netlify.app`.
4. Salve. A mudança pode levar de alguns minutos a algumas horas para valer.

**Opção B: trocar os servidores de nomes (nameservers) para o Netlify DNS.** A Netlify passa a cuidar de todo o DNS. O painel mostra quatro nomes de servidores, e você os coloca no Registro.br no lugar dos atuais. Funciona bem, mas qualquer e-mail ou serviço que já use o domínio precisa ter seus registros copiados para a Netlify antes da troca.

## 4. Esperar o HTTPS

O HTTPS é o cadeado do navegador. A Netlify emite o certificado sozinha (Let's Encrypt), depois que o DNS estiver certo.

1. Na Netlify, abra **Domain management** e vá até a seção **HTTPS**.
2. Se aparecer o botão **Verify DNS configuration**, clique nele.
3. Quando o certificado estiver emitido, o painel avisa. Pode levar de alguns minutos a algumas horas.

## 5. Ativar o aviso do formulário por e-mail e o redirecionamento do endereço provisório

**Ligar a detecção do formulário.** A Netlify só reconhece o formulário se a detecção estiver ligada e o site for montado de novo depois disso. Sem isso, o formulário não recebe mensagens.

1. Na Netlify, abra **Forms** e clique em **Enable form detection**.
2. Peça uma nova publicação: em **Deploys**, use **Trigger deploy**, depois **Deploy site**.
3. Em **Forms**, confira que o formulário **contato** aparece na lista. Ele aparece depois dessa publicação, e não depois do primeiro envio.

**Aviso por e-mail.** Agora falta dizer para onde avisar.

1. Vá em **Site configuration**, depois **Notifications**, e **Form submission notifications**.
2. Clique em **Add notification**, escolha **Email notification** e use o e-mail `lenisezanatoadvocacia@gmail.com`. Escolha o formulário de contato.
3. Salve. Todas as mensagens também ficam guardadas em **Forms**, na própria Netlify.
4. De vez em quando, olhe **Forms > Spam submissions**. O filtro da Netlify pode marcar como spam uma mensagem verdadeira, e ela não chega ao e-mail.

**Redirecionar o endereço provisório.** Para quem acessar `NOME-DO-SITE.netlify.app` cair no endereço oficial:

1. Abra o arquivo `netlify.toml`.
2. Perto do começo há um bloco de redirecionamento com `#` no início de cada linha, com `NOME-DO-SITE` no meio. Tire os `#` e troque `NOME-DO-SITE` pelo nome real do site.
3. Salve e envie para o GitHub com três comandos, nesta ordem: `git add -A`, `git commit -m "Ativa o redirecionamento do endereço provisório"` e `git push`. Sem o `git add` e o `git commit`, o `git push` responde "Everything up-to-date" e nada muda no site. Outro caminho: editar o arquivo direto no site do GitHub (ícone do lápis), que já faz o commit ao salvar. Depois espere a Netlify publicar de novo.

## 6. Verificar o Search Console e enviar o sitemap

O Search Console é a ferramenta gratuita do Google que mostra como o Google enxerga o site.

1. Entre em `search.google.com/search-console` e clique em **Adicionar propriedade**.
2. Escolha **Domínio** e digite `lenisezanatoadvocacia.com.br`. É o jeito preferido.
3. O Google mostra um registro `TXT`. Crie esse registro no DNS (no Registro.br, como no passo 3, ou na Netlify, se você escolheu a opção B) e volte para clicar em **Verificar**.
4. Se não der certo, existe a alternativa de uma tag `meta`, mas ela exige mexer no código do site.
5. Com a propriedade verificada, abra **Sitemaps** e envie `https://www.lenisezanatoadvocacia.com.br/sitemap-index.xml`.

## 7. Colocar o ID do Google Analytics (GA4)

O ID do GA4 deste site é `G-XS91432XEF` (informado pelo Carlos em 03/12/2026). Sem ele, o site não mede visitas. Ele também é necessário para a publicação: sem o ID, o aviso de cookies e o botão "Preferências de cookies" do rodapé não aparecem no site, embora a política de privacidade fale deles.

1. Na Netlify, abra **Site configuration**, depois **Environment variables**.
2. Clique em **Add a variable** e crie uma variável chamada `PUBLIC_GA4_ID`, com o ID como valor.
3. Salve e peça uma nova publicação: em **Deploys**, use **Trigger deploy**, depois **Deploy site**. O ID só entra no site quando ele é montado de novo, então esta nova publicação é obrigatória.
4. No Google Analytics, deixe o **Google Signals** desligado. A política de segurança do site (CSP) não libera os endereços que ele usa, e os dados dele seriam bloqueados.

Faça este passo antes de divulgar o site.

## 8. Atualizar o site no perfil do Google

1. No perfil da empresa no Google (Google Meu Negócio), coloque `https://www.lenisezanatoadvocacia.com.br` como site.
2. Copie o link do perfil.
3. No código, abra `src/data/escritorio.ts`, procure `perfilGoogle` e troque `null` pelo link, entre aspas.
4. Salve e envie para o GitHub com `git add -A`, `git commit -m "Adiciona o link do perfil do Google"` e `git push` (ou edite o arquivo pelo editor do próprio GitHub, que já faz o commit). Espere a Netlify publicar de novo. O mapa e o botão "Como chegar" passam a abrir o perfil.

## Como conferir depois de publicar

- O endereço `https://www.lenisezanatoadvocacia.com.br` abre com o cadeado.
- O endereço `http://lenisezanatoadvocacia.com.br` (sem www) leva para o endereço com www.
- O endereço `NOME-DO-SITE.netlify.app` leva para o endereço oficial (se você ativou o redirecionamento).
- Uma mensagem de teste enviada pelo formulário chega no e-mail e aparece em **Forms** na Netlify.
- O aviso de cookies aparece na primeira visita, e o botão "Preferências de cookies" aparece no rodapé.
- As páginas internas abrem: `/areas` e `/areas/familia`.
- Em **Forms**, olhe a pasta **Spam submissions** da Netlify e o limite mensal de envios do plano.
- Um endereço que não existe, como `/teste-qualquer`, mostra a página 404 do site.
- Os cabeçalhos de segurança estão ativos. Cole o endereço do site em `securityheaders.com`. A nota deve ser boa (A ou A+).

## Pendências antes de publicar

- O link do perfil do Google da Lenise (passo 8).
- O ID do GA4 (passo 7).
- A revisão dos textos listados em `docs/textos-para-revisar.md`.
- Os dois prazos de guarda de dados na política de privacidade.
