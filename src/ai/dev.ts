import { config } from 'dotenv';
config();

import '@/ai/flows/quick-book-recommendations.ts';
import '@/ai/flows/personalized-book-recommendations.ts';
import '@/ai/flows/book-club-recommendations.ts';
import '@/ai/flows/bookshelf-scanner.ts';