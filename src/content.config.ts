import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const writing = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/writing' }),
  schema: ({ image }) => z.object({
    title: z.string(),
    // Must be quoted: unquoted YAML dates become Date objects and silently roll over (2027-13-45 → 2028-02-14).
    date: z
      .string({ error: "Put the date in quotes, e.g. date: '2027-01-15'" })
      .regex(/^\d{4}-\d{2}-\d{2}$/, "Use the form 'YYYY-MM-DD'")
      .refine((s) => {
        const d = new Date(`${s}T00:00:00Z`);
        return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s;
      }, 'Not a real calendar date'),
    summary: z.string().max(160, 'Keep the summary to one short line (160 characters)'),
    // Thumbnail sits next to the post, e.g. thumbnail: './my-post.png'
    thumbnail: image(),
    thumbnailAlt: z.string(),
    draft: z.boolean().optional(),
  }),
});

export const collections = { writing };
