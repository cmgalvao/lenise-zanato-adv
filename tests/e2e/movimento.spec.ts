import { test, expect, type Page } from '@playwright/test';

const RETA = 'M0 60 H40 V60 H90 V60 H90 V60 H130 V60 H170 V60 H210 V60 H600';
const DESTAQUE = 'rgb(217, 178, 111)';

async function abrirEm(page: Page, instante: string) {
  await page.clock.setFixedTime(new Date(instante));
  await page.goto('/');
}

test.describe('relógio com a régua', () => {
  test('no intervalo do almoço, a mensagem e a hora de Brasília', async ({ page }) => {
    await abrirEm(page, '2026-12-07T15:10:00Z');
    const relogio = page.locator('[data-relogio]').first();
    await expect(relogio.locator('[data-mensagem]')).toHaveText('Intervalo do almoço. O atendimento volta às 13h30.');
    await expect(relogio.locator('[data-hora]')).toHaveText('12:10');
    await expect(relogio).toContainText('Agora em Frederico Westphalen/RS');
    await expect(relogio.locator('[data-marcador]')).toBeVisible();
  });

  test('aberto: ponto de destaque, marcador na posição certa, os dois relógios iguais', async ({ page }) => {
    await abrirEm(page, '2026-12-07T16:45:00Z'); // 13:45 em Brasília
    const relogios = page.locator('[data-relogio]');
    await expect(relogios).toHaveCount(2);
    for (const relogio of await relogios.all()) {
      await expect(relogio.locator('[data-mensagem]')).toHaveText('Atendimento aberto agora, até as 17h30.');
      await expect(relogio.locator('[data-hora]')).toHaveText('13:45');
      await expect(relogio.locator('.ponto')).toHaveCSS('background-color', DESTAQUE);
      const esquerda = await relogio.locator('[data-marcador]').evaluate((el) => (el as HTMLElement).style.left);
      expect(parseFloat(esquerda)).toBeCloseTo((345 / 570) * 100, 1);
    }
  });

  test('fechado: sem destaque e sem marcador', async ({ page }) => {
    await abrirEm(page, '2026-12-06T16:00:00Z'); // domingo
    const relogio = page.locator('[data-relogio]').first();
    await expect(relogio.locator('[data-mensagem]')).toHaveText(
      'Fora do horário. Deixe sua mensagem e retorno no próximo dia útil.',
    );
    await expect(relogio.locator('.ponto')).not.toHaveCSS('background-color', DESTAQUE);
    await expect(relogio.locator('[data-marcador]')).toBeHidden();
  });

  test('antes das 8h: mensagem de abertura, sem destaque', async ({ page }) => {
    await abrirEm(page, '2026-12-07T10:00:00Z'); // 07:00
    const relogio = page.locator('[data-relogio]').first();
    await expect(relogio.locator('[data-mensagem]')).toHaveText('O atendimento começa às 8h.');
    await expect(relogio.locator('.ponto')).not.toHaveCSS('background-color', DESTAQUE);
    await expect(relogio.locator('[data-marcador]')).toBeHidden();
  });

  test('a régua é só desenho; a mensagem é texto de verdade e avisa com educação', async ({ page }) => {
    await abrirEm(page, '2026-12-07T14:00:00Z');
    const relogio = page.locator('[data-relogio]').first();
    await expect(relogio.locator('.regua')).toHaveAttribute('aria-hidden', 'true');
    await expect(relogio.locator('[data-mensagem]')).toHaveAttribute('aria-live', 'polite');
    await expect(relogio.locator('[data-hora]')).not.toHaveAttribute('aria-live', /.*/);
  });

  test('o relógio se atualiza sozinho a cada 30 segundos', async ({ page }) => {
    await page.clock.install({ time: new Date('2026-12-07T14:59:40Z') }); // 11:59:40
    await page.goto('/');
    const mensagem = page.locator('[data-relogio] [data-mensagem]').first();
    await expect(mensagem).toHaveText('Atendimento aberto agora, até as 12h.');
    await page.clock.runFor(31_000);
    await expect(mensagem).toHaveText('Intervalo do almoço. O atendimento volta às 13h30.');
  });
});

test.describe('fio do labirinto', () => {
  test('com reduzir movimento, o fio já é reto antes de rolar', async ({ browser }) => {
    const contexto = await browser.newContext({ reducedMotion: 'reduce' });
    const page = await contexto.newPage();
    await page.goto('http://localhost:4321/');
    await expect(page.locator('[data-labirinto] path')).toHaveAttribute('d', RETA);
    await contexto.close();
  });

  test('sem reduzir movimento, começa como labirinto e endireita ao rolar', async ({ page }) => {
    await page.goto('/');
    const caminho = page.locator('[data-labirinto] path');
    const inicial = await caminho.getAttribute('d');
    expect(inicial).toContain('V20');
    await page.locator('[data-secao="declaracao"]').scrollIntoViewIfNeeded();
    await page.evaluate(() => {
      const s = document.querySelector('[data-secao="declaracao"]')!.getBoundingClientRect();
      window.scrollTo(0, window.scrollY + s.bottom - window.innerHeight * 0.4);
    });
    await expect.poll(() => caminho.getAttribute('d')).not.toBe(inicial);
    // Rolando até a seção sair por cima, o fio chega à reta.
    await page.evaluate(() => {
      const s = document.querySelector('[data-secao="declaracao"]')!.getBoundingClientRect();
      window.scrollTo(0, window.scrollY + s.bottom + 10);
    });
    await expect.poll(() => caminho.getAttribute('d')).toBe(RETA);
    // E volta ao labirinto ao rolar para cima.
    await page.evaluate(() => window.scrollTo(0, 0));
    await expect.poll(() => caminho.getAttribute('d')).toBe(inicial);
  });

  test('a seção mantém "Situação" e "Solução" como texto e o fio escondido dos leitores de tela', async ({ page }) => {
    await page.goto('/');
    const declaracao = page.locator('[data-secao="declaracao"]');
    await expect(declaracao.locator('svg[data-labirinto]')).toHaveAttribute('aria-hidden', 'true');
    await expect(declaracao.getByText('Situação', { exact: true })).toBeVisible();
    await expect(declaracao.getByText('Solução', { exact: true })).toBeVisible();
  });
});
