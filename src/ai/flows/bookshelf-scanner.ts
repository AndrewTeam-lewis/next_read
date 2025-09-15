// Bookshelf scanner feature for Next Read app, allowing users to add books to their virtual bookshelf by scanning their physical bookshelf.

'use server';

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const BookshelfScannerInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      "A photo of a bookshelf, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});

export type BookshelfScannerInput = z.infer<typeof BookshelfScannerInputSchema>;

const BookshelfScannerOutputSchema = z.object({
  bookTitles: z
    .array(z.string())
    .describe('A list of book titles identified from the bookshelf image.'),
});

export type BookshelfScannerOutput = z.infer<typeof BookshelfScannerOutputSchema>;

export async function scanBookshelf(input: BookshelfScannerInput): Promise<BookshelfScannerOutput> {
  return bookshelfScannerFlow(input);
}

const bookshelfScannerPrompt = ai.definePrompt({
  name: 'bookshelfScannerPrompt',
  input: {schema: BookshelfScannerInputSchema},
  output: {schema: BookshelfScannerOutputSchema},
  prompt: `You are an AI assistant that identifies book titles from a photo of a bookshelf.

  Analyze the image and extract the titles of the books visible on the shelf.
  Return the titles as a list of strings.

  Photo: {{media url=photoDataUri}}`,
});

const bookshelfScannerFlow = ai.defineFlow(
  {
    name: 'bookshelfScannerFlow',
    inputSchema: BookshelfScannerInputSchema,
    outputSchema: BookshelfScannerOutputSchema,
  },
  async input => {
    const {output} = await bookshelfScannerPrompt(input);
    return output!;
  }
);
