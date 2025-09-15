'use server';

import { z } from 'zod';
import {
  getQuickBookRecommendations,
  QuickBookRecommendationsInput,
  QuickBookRecommendationsOutput,
} from '@/ai/flows/quick-book-recommendations';
import {
  getPersonalizedRecommendations,
  PersonalizedRecommendationsInput,
  PersonalizedRecommendationsOutput,
} from '@/ai/flows/personalized-book-recommendations';
import {
  getBookClubRecommendations,
  BookClubRecommendationsInput,
  BookClubRecommendationsOutput,
} from '@/ai/flows/book-club-recommendations';
import {
  scanBookshelf,
  BookshelfScannerInput,
} from '@/ai/flows/bookshelf-scanner';
import { userBookshelf } from '@/lib/data';
import { bookClubs } from '@/lib/data';

const quickRecsSchema = z.object({
  titles: z.array(z.string()).min(1, 'Please add at least one book.'),
  publicationYearStart: z.coerce.number().optional(),
  publicationYearEnd: z.coerce.number().optional(),
  bookLength: z.string().optional(),
  vibeTags: z.array(z.string()).optional(),
});

const personalizedRecsSchema = z.object({
  publicationYearStart: z.coerce.number().optional(),
  publicationYearEnd: z.coerce.number().optional(),
  bookLength: z.string().optional(),
  vibe: z.string().optional(),
});

const bookClubRecsSchema = z.object({
    clubId: z.string(),
    filters: z.string().optional(),
});

type RecommendationState = {
  recommendations?: QuickBookRecommendationsOutput['recommendations'];
  error?: string;
  timestamp?: number;
};

export async function quickRecsAction(
  prevState: RecommendationState,
  formData: FormData
): Promise<RecommendationState> {
  const titles = formData.getAll('titles[]');
  const rawFormData = {
    titles: titles.map(String).filter(Boolean),
    publicationYearStart: formData.get('publicationYearStart'),
    publicationYearEnd: formData.get('publicationYearEnd'),
    bookLength: formData.get('bookLength'),
    vibeTags: formData.getAll('vibeTags[]').map(String).filter(Boolean),
  };

  const validatedFields = quickRecsSchema.safeParse(rawFormData);

  if (!validatedFields.success) {
    return {
      error: validatedFields.error.flatten().fieldErrors.titles?.join(', ') || 'Validation failed.',
      timestamp: Date.now(),
    };
  }

  try {
    const input: QuickBookRecommendationsInput = validatedFields.data;
    const result = await getQuickBookRecommendations(input);
    return { recommendations: result.recommendations, timestamp: Date.now() };
  } catch (e) {
    return { error: 'Failed to get recommendations. Please try again.', timestamp: Date.now() };
  }
}

export async function personalizedRecsAction(
    prevState: RecommendationState,
    formData: FormData
): Promise<RecommendationState> {
    const rawFormData = {
        publicationYearStart: formData.get('publicationYearStart'),
        publicationYearEnd: formData.get('publicationYearEnd'),
        bookLength: formData.get('bookLength'),
        vibe: formData.get('vibe'),
    };
    
    const validatedFields = personalizedRecsSchema.safeParse(rawFormData);
    if (!validatedFields.success) {
        return {
            error: 'Invalid filter values.',
            timestamp: Date.now(),
        };
    }

    try {
        const input: PersonalizedRecommendationsInput = {
            ...validatedFields.data,
            bookshelf: userBookshelf.map(book => book.title),
        };
        const result = await getPersonalizedRecommendations(input);
        return { recommendations: result.recommendations, timestamp: Date.now() };
    } catch (e) {
        return { error: 'Failed to get recommendations. Please try again.', timestamp: Date.now() };
    }
}

export async function bookClubRecsAction(
    prevState: RecommendationState,
    formData: FormData
): Promise<RecommendationState> {
    const clubId = formData.get('clubId') as string;
    const club = bookClubs.find(c => c.id === clubId);

    if (!club) {
        return { error: 'Book club not found.', timestamp: Date.now() };
    }

    try {
        const input: BookClubRecommendationsInput = {
            bookshelves: club.bookshelves,
            filters: formData.get('filters') as string || undefined,
        };
        const result = await getBookClubRecommendations(input);
        return { recommendations: result.recommendations, timestamp: Date.now() };
    } catch (e) {
        return { error: 'Failed to get recommendations for the book club.', timestamp: Date.now() };
    }
}

export async function scanBookshelfAction(
  prevState: { titles?: string[], error?: string },
  formData: FormData
): Promise<{ titles?: string[], error?: string }> {
  const file = formData.get('bookshelfImage') as File;
  if (!file || file.size === 0) {
    return { error: 'Please select an image to scan.' };
  }

  try {
    const buffer = await file.arrayBuffer();
    const base64Image = Buffer.from(buffer).toString('base64');
    const dataUri = `data:${file.type};base64,${base64Image}`;

    const input: BookshelfScannerInput = { photoDataUri: dataUri };
    const result = await scanBookshelf(input);
    
    return { titles: result.bookTitles };
  } catch (e) {
    console.error(e);
    return { error: 'Failed to scan bookshelf. Please try again.' };
  }
}
