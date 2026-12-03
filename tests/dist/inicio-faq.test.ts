import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseHTML } from 'linkedom';
import { expect, test } from 'vitest';

test('a página inicial tem um bloco FAQPage com as 5 perguntas', () => {
  const html = readFileSync(join(__dirname, '..', '..', 'dist', 'index.html'), 'utf8');
  const { document } = parseHTML(html);
  const blocos = [...document.querySelectorAll('script[type="application/ld+json"]')].map((s: any) =>
    JSON.parse(s.textContent),
  );
  const faq = blocos.flatMap((b) => (Array.isArray(b) ? b : [b])).find((b) => b['@type'] === 'FAQPage');
  expect(faq).toBeTruthy();
  expect(faq.mainEntity).toHaveLength(5);
  const visiveis = [...document.querySelectorAll('#duvidas summary')].map((s: any) => s.textContent.trim());
  expect(faq.mainEntity.map((q: any) => q.name)).toEqual(visiveis);
});
