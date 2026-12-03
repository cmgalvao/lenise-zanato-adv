import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parse } from 'smol-toml';
import { describe, expect, test } from 'vitest';

const toml: any = parse(readFileSync(join(__dirname, '..', '..', 'netlify.toml'), 'utf8'));

function cabecalhos(para: string): Record<string, string> {
  const bloco = (toml.headers ?? []).find((h: any) => h.for === para);
  expect(bloco, `bloco de headers para ${para}`).toBeTruthy();
  return bloco.values;
}

describe('netlify.toml', () => {
  test('build', () => {
    expect(toml.build.command).toBe('npm run build');
    expect(toml.build.publish).toBe('dist');
    expect(toml.build.environment.NODE_VERSION).toBe('24');
  });

  test('redireciona o domínio sem www para o www', () => {
    const r = (toml.redirects ?? []).find((x: any) => x.from === 'https://lenisezanatoadvocacia.com.br/*');
    expect(r).toBeTruthy();
    expect(r.to).toBe('https://www.lenisezanatoadvocacia.com.br/:splat');
    expect(r.status).toBe(301);
    expect(r.force).toBe(true);
  });

  test('cabeçalhos de segurança', () => {
    const h = cabecalhos('/*');
    const csp = h['Content-Security-Policy'];
    expect(csp).toContain("default-src 'self'");
    expect(csp).toContain("frame-ancestors 'none'");
    expect(csp).toContain("form-action 'self'");
    expect(csp).toContain("base-uri 'self'");
    const script = csp.split(';').map((s) => s.trim()).find((s) => s.startsWith('script-src'))!;
    expect(script).toContain('https://www.googletagmanager.com');
    expect(script).not.toContain('unsafe-inline');
    expect(h['Strict-Transport-Security']).toBe('max-age=31536000; includeSubDomains');
    expect(h['X-Content-Type-Options']).toBe('nosniff');
    expect(h['Referrer-Policy']).toBe('strict-origin-when-cross-origin');
    expect(h['Permissions-Policy']).toContain('camera=()');
  });

  test('cache longo para os arquivos versionados', () => {
    expect(cabecalhos('/_astro/*')['Cache-Control']).toBe('public, max-age=31536000, immutable');
  });
});
