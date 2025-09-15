// Book Club Recommendations
'use server';

/**
 * @fileOverview Provides book recommendations for a book club by analyzing the combined bookshelves of all members.
 *
 * - getBookClubRecommendations - A function that handles the book club recommendations process.
 * - BookClubRecommendationsInput - The input type for the getBookClubRecommendations function.
 * - BookClubRecommendationsOutput - The return type for the getBookClubRecommendations function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const BookClubRecommendationsInputSchema = z.object({
  bookshelves: z
    .array(z.array(z.string()))
    .describe('An array of bookshelves, where each bookshelf is an array of book titles.'),
  filters: z.string().optional().describe('Optional filters to apply to the recommendations.'),
});
export type BookClubRecommendationsInput = z.infer<typeof BookClubRecommendationsInputSchema>;

const BookClubRecommendationsOutputSchema = z.object({
  recommendations: z.array(z.string()).describe('A list of book recommendations for the book club.'),
});
export type BookClubRecommendationsOutput = z.infer<typeof BookClubRecommendationsOutputSchema>;

export async function getBookClubRecommendations(
  input: BookClubRecommendationsInput
): Promise<BookClubRecommendationsOutput> {
  return bookClubRecommendationsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'bookClubRecommendationsPrompt',
  input: {schema: BookClubRecommendationsInputSchema},
  output: {schema: BookClubRecommendationsOutputSchema},
  prompt: `You are a book recommendation expert. Given the bookshelves of multiple users in a book club,
  you will provide book recommendations that would appeal to the entire group.

  Bookshelves:
  {{#each bookshelves}}
    User {{@index}}'s Bookshelf:
    {{#each this}}
      - {{this}}
    {{/each}}
  {{/each}}

  Filters: {{{filters}}}

  Please provide a list of book recommendations that would be suitable for this book club.`,
});

const bookClubRecommendationsFlow = ai.defineFlow(
  {
    name: 'bookClubRecommendationsFlow',
    inputSchema: BookClubRecommendationsInputSchema,
    outputSchema: BookClubRecommendationsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
