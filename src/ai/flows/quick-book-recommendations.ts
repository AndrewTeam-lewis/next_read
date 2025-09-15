'use server';

/**
 * @fileOverview A quick book recommendation AI agent.
 *
 * - getQuickBookRecommendations - A function that generates book recommendations based on a few input titles and filters.
 * - QuickBookRecommendationsInput - The input type for the getQuickBookRecommendations function.
 * - QuickBookRecommendationsOutput - The return type for the getQuickBookRecommendations function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import { getBookDetails } from '../tools/book-details-tool';

const QuickBookRecommendationsInputSchema = z.object({
  titles: z
    .array(z.string())
    .describe('A list of book titles that the user enjoys.'),
  publicationYearStart: z
    .number()
    .optional()
    .describe('The start of the publication year range (optional).'),
  publicationYearEnd: z
    .number()
    .optional()
    .describe('The end of the publication year range (optional).'),
  bookLength: z
    .string()
    .optional()
    .describe('The desired length of the books (optional).'),
  vibeTags: z
    .array(z.string())
    .optional()
    .describe('A list of vibe tags to filter the books (optional).'),
});
export type QuickBookRecommendationsInput = z.infer<typeof QuickBookRecommendationsInputSchema>;

const RecommendedBookSchema = z.object({
    title: z.string().describe('The title of the recommended book.'),
    author: z.string().describe("The author of the recommended book."),
    coverUrl: z.string().url().describe('The URL for the book cover image.'),
});

const QuickBookRecommendationsOutputSchema = z.object({
  recommendations: z
    .array(RecommendedBookSchema)
    .describe('A list of recommended books with their details.'),
});
export type QuickBookRecommendationsOutput = z.infer<typeof QuickBookRecommendationsOutputSchema>;

export async function getQuickBookRecommendations(
  input: QuickBookRecommendationsInput
): Promise<QuickBookRecommendationsOutput> {
  return quickBookRecommendationsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'quickBookRecommendationsPrompt',
  input: {schema: z.object({
    titles: z.array(z.string()),
    publicationYearStart: z.number().optional(),
    publicationYearEnd: z.number().optional(),
    bookLength: z.string().optional(),
    vibeTags: z.array(z.string()).optional(),
  })},
  output: {schema: z.object({
    recommendations: z.array(z.string()).describe("A list of recommended book titles, and nothing else.")
  })},
  prompt: `You are a book recommendation expert. Based on the following list of books that the user enjoys, and considering the optional filters provided, recommend a list of 5 books that the user might enjoy. Only return the titles.

Books the user enjoys:
{{#each titles}}- {{{this}}}
{{/each}}

Publication Year Range: {{publicationYearStart}}-{{publicationYearEnd}}
Book Length: {{bookLength}}
Vibe Tags: {{#each vibeTags}}- {{{this}}}
{{/each}}`,
});

const detailsPrompt = ai.definePrompt({
    name: 'bookDetailsPrompt',
    tools: [getBookDetails],
    prompt: `Get the details for the following book: {{{title}}}`,
});

const quickBookRecommendationsFlow = ai.defineFlow(
  {
    name: 'quickBookRecommendationsFlow',
    inputSchema: QuickBookRecommendationsInputSchema,
    outputSchema: QuickBookRecommendationsOutputSchema,
  },
  async input => {
    const titleResponse = await prompt(input);
    const titles = titleResponse.output?.recommendations || [];

    const recommendationDetails = await Promise.all(
        titles.map(async title => {
            const detailsResponse = await detailsPrompt({ title });
            const details = detailsResponse.output?.toolResult;
            return {
                title: details?.title || title,
                author: details?.authors?.join(', ') || 'Unknown Author',
                coverUrl: details?.thumbnailUrl || `https://picsum.photos/seed/${encodeURIComponent(title)}/300/450`,
            }
        })
    );

    return { recommendations: recommendationDetails };
  }
);
