import { defineConfig } from 'vitest/config';

// Testes que leem a pasta dist já gerada por `npm run build`.
export default defineConfig({
  test: {
    include: ['tests/dist/**/*.test.ts'],
    passWithNoTests: true,
  },
});
