import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

export const collections = {
  research: defineCollection({
    // los archivos que empiezan por _ (como la plantilla) no se publican nunca
    loader: glob({ pattern: ['**/*.md', '!**/_*.md'], base: './src/content/research' }),
    schema: z.object({
      titulo: z.string(),
      resumen: z.string().max(200),
      fecha: z.coerce.date(),
      actualizado: z.coerce.date().optional(),
      temas: z.array(z.string()).default([]),
      cve: z.string().regex(/^CVE-\d{4}-\d{4,}$/).optional(),
      codigo: z.url().optional(),
      borrador: z.boolean().default(true)
    })
  })
};
