// src/services/google-books-api.ts
import { z } from 'zod';

const BookDetailsSchema = z.object({
  title: z.string().optional(),
  authors: z.array(z.string()).optional(),
  description: z.string().optional(),
  thumbnailUrl: z.string().url().optional(),
});
export type BookDetails = z.infer<typeof BookDetailsSchema>;

export async function fetchBookDetails(
  title: string
): Promise<BookDetails | null> {
  const apiKey = process.env.GOOGLE_BOOKS_API_KEY;
  if (!apiKey) {
    console.warn('Google Books API key is not set. Using placeholder data.');
    // In a real app, you might want to return a specific error or a default book object
    return {
        title,
        authors: ['Unknown Author'],
        description: 'Book details could not be loaded. API key is missing.',
        thumbnailUrl: `https://picsum.photos/seed/${title.replace(/\s/g, '')}/300/450`,
    };
  }

  const url = `https://www.googleapis.com/books/v1/volumes?q=intitle:${encodeURIComponent(
    title
  )}&key=${apiKey}`;

  try {
    const response = await fetch(url);
    if (!response.ok) {
      console.error(`Google Books API request failed: ${response.statusText}`);
      return null;
    }
    const data = await response.json();
    const book = data.items?.[0]?.volumeInfo;

    if (!book) {
      return null;
    }

    return BookDetailsSchema.parse({
      title: book.title,
      authors: book.authors,
      description: book.description,
      thumbnailUrl:
        book.imageLinks?.thumbnail || book.imageLinks?.smallThumbnail,
    });
  } catch (error) {
    console.error('Error fetching or parsing book details:', error);
    return null;
  }
}
