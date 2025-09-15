// src/ai/flows/personalized-book-recommendations.ts
'use server';

/**
 * @fileOverview Personalized book recommendations for logged-in users based on their bookshelf and filters.
 *
 * - getPersonalizedRecommendations - A function that generates personalized book recommendations.
 * - PersonalizedRecommendationsInput - The input type for the getPersonalizedRecommendations function.
 * - PersonalizedRecommendationsOutput - The return type for the getPersonalizedRecommendations function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import { getBookDetails } from '../tools/book-details-tool';

const PersonalizedRecommendationsInputSchema = z.object({
  bookshelf: z.array(
    z.string().describe('A book title on the user\'s virtual bookshelf.')
  ).describe('The user\'s virtual bookshelf.'),
  publicationYearStart: z.number().optional().describe('The start of the publication year range for the book.'),
  publicationYearEnd: z.number().optional().describe('The end of the publication year range for the book.'),
  bookLength: z.string().optional().describe('The length of the book (e.g., short, medium, long).'),
  vibe: z.string().optional().describe('The vibe or type of the book (e.g., Summer Read, Classic, Adventure).'),
});

export type PersonalizedRecommendationsInput = z.infer<typeof PersonalizedRecommendationsInputSchema>;

const RecommendedBookSchema = z.object({
    title: z.string().describe('The title of the recommended book.'),
    author: z.string().describe("The author of the recommended book."),
    coverUrl: z.string().url().describe('The URL for the book cover image.'),
});

const PersonalizedRecommendationsOutputSchema = z.object({
  recommendations: z.array(RecommendedBookSchema).describe('A list of personalized book recommendations with details.'),
});

export type PersonalizedRecommendationsOutput = z.infer<typeof PersonalizedRecommendationsOutputSchema>;

export async function getPersonalizedRecommendations(input: PersonalizedRecommendationsInput): Promise<PersonalizedRecommendationsOutput> {
  return personalizedRecommendationsFlow(input);
}

const personalizedRecommendationsPrompt = ai.definePrompt({
  name: 'personalizedRecommendationsPrompt',
  input: {schema: z.object({
    bookshelf: z.array(z.string()),
    publicationYearStart: z.number().optional(),
    publicationYearEnd: z.number().optional(),
    bookLength: z.string().optional(),
    vibe: z.string().optional(),
  })},
  output: {schema: z.object({
    recommendations: z.array(z.string()).describe("A list of recommended book titles, and nothing else.")
  })},
  prompt: `You are a book recommendation expert. Given a user's bookshelf and selected filters, you will provide 5 personalized book recommendations.

User's Bookshelf: {{#each bookshelf}}{{{this}}}{{#unless @last}}, {{/unless}}{{/each}}

Filters:
{{#if publicationYearStart}}Publication Year Range: {{{publicationYearStart}}}-{{{publicationYearEnd}}}{{/if}}
{{#if bookLength}}Book Length: {{{bookLength}}}{{/if}}
{{#if vibe}}Vibe: {{{vibe}}}{{/if}}

Provide a list of book recommendations tailored to the user's preferences, considering both their bookshelf and the applied filters. Only return the book titles.
`,
});

const detailsPrompt = ai.definePrompt({
    name: 'bookDetailsPrompt',
    tools: [getBookDetails],
    prompt: `Get the details for the following book: {{{title}}}`,
});

const personalizedRecommendationsFlow = ai.defineFlow(
  {
    name: 'personalizedRecommendationsFlow',
    inputSchema: PersonalizedRecommendationsInputSchema,
    outputSchema: PersonalizedRecommendationsOutputSchema,
  },
  async input => {
    const titleResponse = await personalizedRecommendationsPrompt(input);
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
