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
import { getBookDetails } from '../tools/book-details-tool';

const BookClubRecommendationsInputSchema = z.object({
  bookshelves: z
    .array(z.array(z.string()))
    .describe('An array of bookshelves, where each bookshelf is an array of book titles.'),
  filters: z.string().optional().describe('Optional filters to apply to the recommendations.'),
});
export type BookClubRecommendationsInput = z.infer<typeof BookClubRecommendationsInputSchema>;

const RecommendedBookSchema = z.object({
    title: z.string().describe('The title of the recommended book.'),
    author: z.string().describe("The author of the recommended book."),
    coverUrl: z.string().url().describe('The URL for the book cover image.'),
});

const BookClubRecommendationsOutputSchema = z.object({
  recommendations: z.array(RecommendedBookSchema).describe('A list of book recommendations for the book club with details.'),
});
export type BookClubRecommendationsOutput = z.infer<typeof BookClubRecommendationsOutputSchema>;

export async function getBookClubRecommendations(
  input: BookClubRecommendationsInput
): Promise<BookClubRecommendationsOutput> {
  return bookClubRecommendationsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'bookClubRecommendationsPrompt',
  input: {schema: z.object({
      bookshelves: z.array(z.array(z.string())),
      filters: z.string().optional(),
  })},
  output: {schema: z.object({
    recommendations: z.array(z.string()).describe("A list of recommended book titles, and nothing else.")
  })},
  prompt: `You are a book recommendation expert. Given the bookshelves of multiple users in a book club,
  you will provide 5 book recommendations that would appeal to the entire group.

  Bookshelves:
  {{#each bookshelves}}
    User {{@index}}'s Bookshelf:
    {{#each this}}
      - {{this}}
    {{/each}}
  {{/each}}

  Filters: {{{filters}}}

  Please provide a list of book recommendations that would be suitable for this book club. Only return the titles.`,
});

const detailsPrompt = ai.definePrompt({
    name: 'bookDetailsPrompt',
    tools: [getBookDetails],
    prompt: `Get the details for the following book: {{{title}}}`,
});

const bookClubRecommendationsFlow = ai.defineFlow(
  {
    name: 'bookClubRecommendationsFlow',
    inputSchema: BookClubRecommendationsInputSchema,
    outputSchema: BookClubRecommendationsOutputSchema,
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
