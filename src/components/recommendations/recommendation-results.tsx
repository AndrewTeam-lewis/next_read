'use client';

import { useFormStatus } from 'react-dom';
import Image from 'next/image';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { BookOpenCheck, Search } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

type Recommendation = {
  title: string;
  author: string;
  coverUrl: string;
};

type RecommendationResultsProps = {
  state: {
    recommendations?: Recommendation[];
    error?: string;
    timestamp?: number;
  };
};

export default function RecommendationResults({ state }: RecommendationResultsProps) {
  const { pending } = useFormStatus();

  return (
    <Card className="sticky top-24">
      <CardHeader>
        <CardTitle className="font-headline text-2xl flex items-center gap-2">
          <BookOpenCheck className="text-primary" />
          Your Next Read
        </CardTitle>
      </CardHeader>
      <CardContent className="h-[32rem] overflow-y-auto">
        {pending && (
          <div className="space-y-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="flex items-center space-x-4">
                <Skeleton className="h-24 w-16 rounded-md" />
                <div className="space-y-2">
                  <Skeleton className="h-4 w-[200px]" />
                  <Skeleton className="h-4 w-[150px]" />
                </div>
              </div>
            ))}
          </div>
        )}
        {!pending && state.recommendations && state.recommendations.length > 0 && (
          <ul className="space-y-4">
            {state.recommendations.map((rec, index) => (
              <li key={index} className="flex items-start gap-4 p-4 bg-secondary/50 rounded-lg">
                <div className="flex-shrink-0">
                   <Image
                      src={rec.coverUrl}
                      alt={`Cover of ${rec.title}`}
                      width={64}
                      height={96}
                      className="rounded-md shadow-md"
                      unoptimized // Since URLs can come from Google Books directly
                    />
                </div>
                <div>
                    <p className="font-semibold">{rec.title}</p>
                    <p className="text-sm text-muted-foreground">{rec.author}</p>
                </div>
              </li>
            ))}
          </ul>
        )}
        {!pending && state.recommendations && state.recommendations.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full text-center">
             <Search className="size-16 text-muted-foreground/50 mb-4" />
            <p className="text-muted-foreground">No recommendations found.</p>
            <p className="text-sm text-muted-foreground/80">Try adjusting your filters.</p>
          </div>
        )}
        {!pending && !state.recommendations && (
           <div className="flex flex-col items-center justify-center h-full text-center">
            <Search className="size-16 text-muted-foreground/50 mb-4" />
            <h3 className="text-lg font-semibold">Ready to Discover?</h3>
            <p className="text-muted-foreground">Your recommendations will appear here.</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
