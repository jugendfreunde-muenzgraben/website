import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const news = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/news' }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    author: z.string().optional(),
    image: z.string().optional(),
    draft: z.boolean().default(false),
  }),
});

export const downloadCategories = ['Einladungen', 'Vereinsnachrichtenblätter', 'Vereinsunterlagen', 'Protokolle'] as const;

const downloads = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/downloads' }),
  schema: z.object({
    title: z.string(),
    category: z.enum(downloadCategories),
    year: z.coerce.number(),
    sort: z.coerce.number().optional(),
    file: z.string(),
  }),
});

const seiten = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/seiten' }),
  schema: z.object({
    title: z.string(),
    path: z.string(),
    description: z.string().optional(),
    order: z.number().default(0),
  }),
});

export const collections = { news, downloads, seiten };
