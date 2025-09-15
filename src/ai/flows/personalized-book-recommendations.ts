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

const PersonalizedRecommendationsInputSchema = z.object({
  bookshelf: z.array(
    z.string().describe('A book title on the user\'s virtual bookshelf.')
  ).describe('The user\'s virtual bookshelf.'),
  publicationYear: z.number().optional().describe('The publication year of the book.'),
  bookLength: z.string().optional().describe('The length of the book (e.g., short, medium, long).'),
  vibe: z.string().optional().describe('The vibe or type of the book (e.g., Summer Read, Classic, Adventure).'),
});

export type PersonalizedRecommendationsInput = z.infer<typeof PersonalizedRecommendationsInputSchema>;

const PersonalizedRecommendationsOutputSchema = z.object({
  recommendations: z.array(
    z.string().describe('A recommended book title.')
  ).describe('A list of personalized book recommendations.'),
});

export type PersonalizedRecommendationsOutput = z.infer<typeof PersonalizedRecommendationsOutputSchema>;

export async function getPersonalizedRecommendations(input: PersonalizedRecommendationsInput): Promise<PersonalizedRecommendationsOutput> {
  return personalizedRecommendationsFlow(input);
}

const personalizedRecommendationsPrompt = ai.definePrompt({
  name: 'personalizedRecommendationsPrompt',
  input: {schema: PersonalizedRecommendationsInputSchema},
  output: {schema: PersonalizedRecommendationsOutputSchema},
  prompt: `You are a book recommendation expert. Given a user's bookshelf and selected filters, you will provide personalized book recommendations.

User's Bookshelf: {{#each bookshelf}}{{{this}}}{{#unless @last}}, {{/unless}}{{/each}}

Filters:
{{#if publicationYear}}Publication Year: {{{publicationYear}}}{{/if}}
{{#if bookLength}}Book Length: {{{bookLength}}}{{/if}}
{{#if vibe}}Vibe: {{{vibe}}}{{/if}}

Provide a list of book recommendations tailored to the user's preferences, considering both their bookshelf and the applied filters. Return the recommendations as a numbered list.
`, // Modified Handlebars template
});

const personalizedRecommendationsFlow = ai.defineFlow(
  {
    name: 'personalizedRecommendationsFlow',
    inputSchema: PersonalizedRecommendationsInputSchema,
    outputSchema: PersonalizedRecommendationsOutputSchema,
  },
  async input => {
    const {output} = await personalizedRecommendationsPrompt(input);
    return output!;
  }
);
