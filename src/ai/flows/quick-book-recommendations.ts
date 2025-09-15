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

const QuickBookRecommendationsInputSchema = z.object({
  titles: z
    .array(z.string())
    .describe('A list of book titles that the user enjoys.'),
  publicationYear: z
    .number()
    .optional()
    .describe('The publication year of the books (optional).'),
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

const QuickBookRecommendationsOutputSchema = z.object({
  recommendations: z
    .array(z.string())
    .describe('A list of recommended book titles.'),
});
export type QuickBookRecommendationsOutput = z.infer<typeof QuickBookRecommendationsOutputSchema>;

export async function getQuickBookRecommendations(
  input: QuickBookRecommendationsInput
): Promise<QuickBookRecommendationsOutput> {
  return quickBookRecommendationsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'quickBookRecommendationsPrompt',
  input: {schema: QuickBookRecommendationsInputSchema},
  output: {schema: QuickBookRecommendationsOutputSchema},
  prompt: `You are a book recommendation expert. Based on the following list of books that the user enjoys, and considering the optional filters provided, recommend a list of books that the user might enjoy.

Books the user enjoys:
{{#each titles}}- {{{this}}}
{{/each}}

Publication Year: {{publicationYear}}
Book Length: {{bookLength}}
Vibe Tags: {{#each vibeTags}}- {{{this}}}
{{/each}}`,
});

const quickBookRecommendationsFlow = ai.defineFlow(
  {
    name: 'quickBookRecommendationsFlow',
    inputSchema: QuickBookRecommendationsInputSchema,
    outputSchema: QuickBookRecommendationsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
