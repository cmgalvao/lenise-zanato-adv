import { test, expect, type Page } from '@playwright/test';

const H1 = 'Direito explicado com clareza, para você decidir com segurança.';
const HORARIO = 'Segunda a sexta, das 8h às 12h e das 13h30 às 17h30';

/** Nada pode passar da largura da janela (rolagem lateral). */
async function semRolagemLateral(page: Page) {
  const { largura, janela } = await page.evaluate(() => ({
    largura: document.documentElement.scrollWidth,
    janela: window.innerWidth,
  }));
  expect(largura).toBeLessThanOrEqual(janela);
}

const MAILTO = 'mailto:lenisezanatoadvocacia@gmail.com?subject=Contato%20pelo%20site&body=Ol%C3%A1%2C%20Lenise.%20Vim%20pelo%20site%20e%20gostaria%20de%20agendar%20uma%20consulta.%0D%0A%0D%0AMeu%20nome%3A%0D%0ATelefone%3A%0D%0ASobre%20o%20que%20preciso%20de%20orienta%C3%A7%C3%A3o%3A';

/** Os itens visíveis da linha de cima do topo cabem nela, sem se sobrepor. */
async function linhaDeCimaCabe(page: Page) {
  const problemas = await page.evaluate(async () => {
    await document.fonts.ready;
    const linha = document.querySelector<HTMLElement>('[data-secao="topo"] .linha')!;
    const caixa = linha.getBoundingClientRect();
    const itens = [...linha.children]
      .filter((el) => getComputedStyle(el).display !== 'none')
      .map((el) => ({ nome: el.className || el.tagName, r: el.getBoundingClientRect() }));
    const erros: string[] = [];
    itens.forEach(({ nome, r }, i) => {
      if (r.left < caixa.left - 0.5 || r.right > caixa.right + 0.5) erros.push(`${nome} sai da linha`);
      const anterior = itens[i - 1];
      if (anterior && r.left < anterior.r.right - 0.5) erros.push(`${nome} cobre ${anterior.nome}`);
    });
    return erros;
  });
  expect(problemas).toEqual([]);
}

test.describe('página inicial', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('título, descrição e um único h1', async ({ page }) => {
    await expect(page).toHaveTitle('Lenise Zanato Advocacia | Advogada em Frederico Westphalen/RS');
    const descricao = (await page.locator('meta[name="description"]').getAttribute('content')) ?? '';
    expect(descricao.length).toBeGreaterThanOrEqual(140);
    expect(descricao.length).toBeLessThanOrEqual(160);
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.locator('h1')).toHaveText(H1);
  });

  test('o topo mostra a cidade e a OAB', async ({ page }) => {
    const topo = page.locator('[data-secao="topo"]');
    await expect(topo.getByText('Advocacia em Frederico Westphalen/RS', { exact: true })).toBeVisible();
    await expect(topo.getByText('OAB/RS 96.533', { exact: true })).toBeVisible();
    await expect(topo.locator('.mast')).toHaveText('Lenise Zanato');
  });

  test('o topo mostra o e-mail à direita, como no demo, e o esconde até 640 px', async ({ page }, info) => {
    const email = page.locator(`[data-secao="topo"] a[href="${MAILTO}"]`);
    await expect(email).toHaveCount(1);
    await expect(email).toHaveText('lenisezanatoadvocacia@gmail.com');
    await expect(email).toHaveAttribute('data-evento', 'clique_email');
    if (info.project.name !== 'desktop') {
      await expect(email).toBeHidden();
      return;
    }
    await expect(email).toBeVisible();
    await expect(email).toHaveCSS('font-style', 'italic');
    await linhaDeCimaCabe(page);
    // Entre 641 e 1000 px o e-mail fica ao lado do botão Menu; em 640 px some.
    for (const largura of [641, 800, 1000, 1001]) {
      await page.setViewportSize({ width: largura, height: 800 });
      await expect(email).toBeVisible();
      await linhaDeCimaCabe(page);
    }
    await page.setViewportSize({ width: 640, height: 800 });
    await expect(email).toBeHidden();
  });

  test('o nome gigante ocupa a largura do topo sem passar dela', async ({ page }) => {
    const { nome, bloco } = await page.evaluate(async () => {
      await document.fonts.ready;
      const el = document.querySelector<HTMLElement>('.mast')!;
      const pai = el.parentElement!;
      const estilo = getComputedStyle(pai);
      return {
        nome: el.getBoundingClientRect().width,
        bloco: pai.clientWidth - parseFloat(estilo.paddingLeft) - parseFloat(estilo.paddingRight),
      };
    });
    expect(nome).toBeLessThanOrEqual(bloco);
    expect(nome).toBeGreaterThan(bloco * 0.97);
  });

  test('barra de cima: escondida no topo e visível depois do nome gigante', async ({ page }) => {
    const barra = page.locator('[data-barra-topo]');
    await expect(barra).toBeHidden();
    // A barra escondida não ocupa lugar: o topo da página começa no alto da tela.
    expect((await page.locator('[data-secao="topo"]').boundingBox())?.y).toBe(0);

    await page.evaluate(() => {
      const gigante = document.querySelector('[data-topo-gigante]')!;
      window.scrollTo(0, gigante.getBoundingClientRect().bottom + window.scrollY + 40);
    });
    await expect(barra).toBeVisible();

    await page.evaluate(() => window.scrollTo(0, 0));
    await expect(barra).toBeHidden();
  });

  test('o botão Menu do topo abre o menu e recebe o foco de volta (celular)', async ({ page }, info) => {
    test.skip(info.project.name !== 'celular', 'só no celular');
    const botao = page.locator('[data-secao="topo"] [data-abre-menu]');
    await expect(botao).toBeVisible();
    await expect(botao).toHaveAttribute('aria-controls', 'menu');
    await expect(botao).toHaveAttribute('aria-expanded', 'false');
    await botao.click();
    await expect(page.locator('dialog#menu')).toBeVisible();
    await expect(botao).toHaveAttribute('aria-expanded', 'true');
    await page.keyboard.press('Escape');
    await expect(page.locator('dialog#menu')).toBeHidden();
    await expect(botao).toBeFocused();
  });

  test('abertura: botões e a linha do WhatsApp', async ({ page }) => {
    const abertura = page.locator('[data-secao="abertura"]');
    await expect(abertura.getByRole('link', { name: 'Agendar consulta' })).toHaveAttribute(
      'href',
      '/contato#formulario',
    );
    await expect(abertura.getByRole('link', { name: 'Entenda como funciona' })).toHaveAttribute('href', '#como');
    await expect(page.locator('#como')).toHaveCount(1);

    await expect(abertura).toContainText('Ou fale pelo WhatsApp, (55) 99188-8782. Respondo no mesmo dia útil.');
    const numero = abertura.getByRole('link', { name: '(55) 99188-8782' });
    await expect(numero).toHaveAttribute('href', 'https://wa.me/5555991888782?text=Ol%C3%A1%2C%20Lenise.%20Vim%20pelo%20site%20e%20gostaria%20de%20agendar%20uma%20consulta.');
    await expect(numero).toHaveAttribute('data-evento', 'clique_whatsapp');
    await expect(numero).toHaveAttribute('target', '_blank');
    await expect(numero).toHaveAttribute('rel', 'noopener');
  });

  test('declaração em Cream Field, com o fio do labirinto', async ({ page }) => {
    const declaracao = page.locator('[data-secao=declaracao]');
    await expect(declaracao).toHaveCSS('background-color', 'rgb(245, 236, 216)');
    await expect(declaracao).toHaveCSS('color', 'rgb(74, 52, 40)');
    await expect(declaracao.locator('em').first()).toHaveCSS('color', 'rgb(30, 58, 47)');
    await expect(declaracao.locator('[data-labirinto]')).toHaveCount(1);
    await expect(declaracao.getByText('Situação', { exact: true })).toBeVisible();
    await expect(declaracao.getByText('Solução', { exact: true })).toBeVisible();
  });

  test('sem bloco de destaque: nada com fundo na cor de destaque passa de 80 px de altura', async ({ page }) => {
    const altos = await page.evaluate(() =>
      [...document.querySelectorAll('*')]
        .filter(
          (el) =>
            getComputedStyle(el).backgroundColor === 'rgb(217, 178, 111)' && el.getBoundingClientRect().height > 80,
        )
        .map((el) => el.outerHTML.slice(0, 120)),
    );
    expect(altos).toEqual([]);
  });

  test('áreas na ordem oficial', async ({ page }) => {
    await expect(page.locator('[data-secao="areas"] summary h3')).toHaveText([
      'Previdenciário',
      'Consumidor',
      'Família',
      'Trabalhista',
    ]);
  });

  test('abrir Família mostra o link para a página da área', async ({ page }) => {
    const familia = page
      .locator('[data-secao="areas"] details')
      .filter({ has: page.locator('summary h3', { hasText: /^Família$/ }) });
    await familia.locator('summary').click();
    await expect(familia).toHaveAttribute('open', '');
    const link = familia.getByRole('link', { name: 'Ver a página de Família' });
    await expect(link).toBeVisible();
    await expect(link).toHaveAttribute('href', '/areas/familia');
  });

  test('dúvidas: 5 perguntas, com a âncora fora da barra de cima', async ({ page }) => {
    const duvidas = page.locator('#duvidas');
    await expect(duvidas.locator('details')).toHaveCount(5);
    const { margem, barra } = await page.evaluate(() => ({
      margem: parseFloat(getComputedStyle(document.querySelector('#duvidas')!).scrollMarginTop),
      barra: document.querySelector<HTMLElement>('[data-barra-topo]')!.offsetHeight,
    }));
    expect(margem).toBeGreaterThanOrEqual(barra);
  });

  test('contato: chamada, botões e a lista de Contatos só no rodapé', async ({ page }) => {
    const contato = page.locator('[data-secao="contato"]');
    await expect(contato.getByRole('link', { name: 'Agendar consulta' })).toHaveAttribute(
      'href',
      '/contato#formulario',
    );
    const email = contato.getByRole('link', { name: 'Prefiro enviar um e-mail', exact: true });
    await expect(email).toBeVisible();
    await expect(email).toHaveAttribute('href', MAILTO);
    await expect(email).toHaveAttribute('data-evento', 'clique_email');
    await expect(contato.locator('[data-evento="clique_whatsapp"]')).toHaveAttribute(
      'href',
      'https://wa.me/5555991888782?text=Ol%C3%A1%2C%20Lenise.%20Vim%20pelo%20site%20e%20gostaria%20de%20agendar%20uma%20consulta.',
    );
    for (const evento of ['clique_telefone', 'clique_instagram', 'clique_como_chegar']) {
      // "Como chegar" também aparece no bloco do mapa, na chamada final.
      await expect(page.locator(`[data-evento="${evento}"]`)).toHaveCount(evento === 'clique_como_chegar' ? 2 : 1);
      await expect(page.locator(`#contatos-rodape [data-evento="${evento}"]`)).toHaveCount(1);
    }
    // O e-mail aparece no topo e na chamada, como no demo; na lista de Contatos, só no rodapé.
    await expect(page.locator('[data-evento="clique_email"]')).toHaveCount(3);
    await expect(page.locator('#contatos-rodape [data-evento="clique_email"]')).toHaveCount(1);
  });

  test('áreas de toque de 44 px', async ({ page }) => {
    const alvos = page.locator(
      'main summary, main .botao, main .acoes a, main .area a, main .whatsapp a, main .cabeca a, [data-secao="topo"] a:visible, [data-secao="topo"] button:visible',
    );
    const total = await alvos.count();
    expect(total).toBeGreaterThan(10);
    for (let i = 0; i < total; i++) {
      const alvo = alvos.nth(i);
      if (!(await alvo.isVisible())) continue;
      const caixa = await alvo.boundingBox();
      expect(caixa?.height ?? 0, await alvo.evaluate((el) => el.outerHTML.slice(0, 80))).toBeGreaterThanOrEqual(44);
    }
  });

  test('sem rolagem lateral em 390 e 360 px', async ({ page }, info) => {
    test.skip(info.project.name !== 'celular', 'só no celular');
    await semRolagemLateral(page);
    await page.setViewportSize({ width: 360, height: 780 });
    await page.reload();
    await semRolagemLateral(page);
  });
});

test.describe('página inicial sem JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('sem JavaScript o relógio mostra só o horário por extenso, sem dizer se está aberto', async ({ page }) => {
    await page.goto('/');
    const relogios = page.locator('[data-relogio]');
    await expect(relogios).toHaveCount(2);
    for (const relogio of await relogios.all()) {
      await expect(relogio.locator('[data-mensagem]')).toHaveText(HORARIO);
      expect(await relogio.evaluate((el) => (el as HTMLElement).innerText)).not.toMatch(/aberto|fechado|agora|--:--/i);
      await expect(relogio.locator('[data-hora]')).toBeHidden();
    }
  });

  test('o nome gigante aparece e as listas abrem com um clique', async ({ page }) => {
    await page.goto('/');
    const nome = page.locator('.mast');
    await expect(nome).toBeVisible();
    await expect(nome).toHaveCSS('opacity', '1');
    expect((await nome.boundingBox())?.height ?? 0).toBeGreaterThan(0);

    // Sem JavaScript a barra de cima fica no lugar de sempre; o botão Menu do topo, que não abriria nada, some.
    await expect(page.locator('[data-barra-topo]')).toBeVisible();
    await expect(page.locator('[data-secao="topo"] [data-abre-menu]')).toBeHidden();

    const familia = page
      .locator('[data-secao="areas"] details')
      .filter({ has: page.locator('summary h3', { hasText: /^Família$/ }) });
    await familia.locator('summary').click();
    await expect(familia).toHaveAttribute('open', '');
    await expect(familia.getByRole('link', { name: 'Ver a página de Família' })).toBeVisible();

    const pergunta = page.locator('#duvidas details').first();
    await pergunta.locator('summary').click();
    await expect(pergunta).toHaveAttribute('open', '');
    await expect(pergunta.locator('p')).toBeVisible();
  });

  test('sem rolagem lateral em 390 e 360 px', async ({ page }, info) => {
    test.skip(info.project.name !== 'celular', 'só no celular');
    await page.goto('/');
    await semRolagemLateral(page);
    await page.setViewportSize({ width: 360, height: 780 });
    await page.reload();
    await semRolagemLateral(page);
  });
});
