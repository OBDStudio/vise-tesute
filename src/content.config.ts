import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

/** Every translatable string is the same shape: { ro, ru }.
 *  Russian is optional so Romanian can be written first without breaking
 *  the build — the templates fall back to Romanian when ru is missing. */
const t = z.object({ ro: z.string(), ru: z.string().optional() });

const lucrari = defineCollection({
  loader: glob({ pattern: '**/*.yaml', base: './src/content/lucrari' }),
  schema: z.object({
    titlu: t,
    an: z.number().int(),
    tehnica: t,
    // null until the piece is actually measured. Never invented.
    dimensiuni: z.string().nullable().default(null),
    disponibilitate: z.enum([
      'disponibila',
      'editie-limitata',
      'colectie-privata',
      'la-comanda',
    ]),
    editie: z.object({ numar: z.number(), din: z.number() }).optional(),
    pret_lei: z.number().optional(),
    descriere: t.optional(),
    // A work can hold its painted study, the finished tapestry and details.
    // Showing a study beside its tapestry is the strongest asset the brand
    // has; the model carries it from day one even though the tapestry
    // photographs do not exist yet.
    imagini: z
      .array(
        z.object({
          src: z.string(),
          fel: z.enum(['studiu', 'tapiserie', 'detaliu']).default('studiu'),
        }),
      )
      .min(1),
    // Drives the portfolio filter chips. Only categories that actually have
    // works get a chip rendered, so the row is never a set of dead filters.
    categorie: z.enum(['tapiserie', 'picturi', 'cursuri']).default('tapiserie'),
    ordine: z.number().int().default(0),
    publicat: z.boolean().default(true),
  }),
});

const cursuri = defineCollection({
  loader: glob({ pattern: '**/*.yaml', base: './src/content/cursuri' }),
  schema: z.object({
    titlu: t,
    // Adding a one-day, seasonal or private course is a new file with a
    // different format — no template work, no code.
    format: z.enum(['atelier', 'curs', 'o-zi', 'privat', 'sezonier']),
    ore: z.number(),
    persoane_max: z.number().int(),
    pret_lei: z.number().int(),
    ce_faci: t,
    materiale_incluse: z.boolean().default(true),
    ordine: z.number().int().default(0),
    publicat: z.boolean().default(true),
  }),
});

/** Stubbed deliberately. The blog was cut from this build; defining the
 *  collection now means adding it later is a page template, not a
 *  restructure. The directory is empty and that is valid. */
const jurnal = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/jurnal' }),
  schema: z.object({
    titlu: t,
    data: z.coerce.date(),
    rezumat: t.optional(),
    imagine: z.string().optional(),
    publicat: z.boolean().default(false),
  }),
});

export const collections = { lucrari, cursuri, jurnal };
