import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const perguntaResposta = z.object({ pergunta: z.string(), resposta: z.string() });

const areas = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/areas' }),
  schema: z.object({
    ordem: z.number().int().min(1).max(4),
    rotulo: z.string(),
    resumo: z.string(),
    descricaoBusca: z.string().min(120).max(160),
    situacoes: z.array(z.string()).min(3).max(5),
    documentos: z.array(z.string()).min(4).max(6),
    duvidas: z.array(perguntaResposta).length(3),
    revisar: z.boolean(),
  }),
});

const duvidas = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/duvidas' }),
  schema: z.object({
    itens: z.array(perguntaResposta).length(5),
    revisar: z.boolean(),
  }),
});

const paginas = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/paginas' }),
  schema: z.object({
    titulo: z.string(),
    subtitulo: z.string().optional(),
    descricaoBusca: z.string(),
    revisar: z.boolean(),
  }),
});

export const collections = { areas, duvidas, paginas };
