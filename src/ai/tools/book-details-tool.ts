// src/ai/tools/book-details-tool.ts
'use server';

import { ai } from '@/ai/genkit';
import { fetchBookDetails } from '@/services/google-books-api';
import { z } from 'genkit';

export const getBookDetails = ai.defineTool(
  {
    name: 'getBookDetails',
    description:
      'Get detailed information about a book, such as author, description, and cover image URL.',
    input: { schema: z.object({ title: z.string() }) },
    output: {
      schema: z.object({
        title: z.string().optional(),
        authors: z.array(z.string()).optional(),
        description: z.string().optional(),
        thumbnailUrl: z.string().url().optional(),
      }),
    },
  },
  async ({ title }) => {
    return (await fetchBookDetails(title)) || {};
  }
);
