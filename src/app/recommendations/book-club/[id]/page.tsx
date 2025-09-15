import RecommendationForm from "@/components/recommendations/recommendation-form";
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
import { bookClubs } from '@/lib/data';
import { notFound } from 'next/navigation';

type BookClubPageProps = {
  params: {
    id: string;
  }
}

export default function BookClubPage({ params }: BookClubPageProps) {
  const club = bookClubs.find(c => c.id === params.id);

  if (!club) {
    notFound();
  }

  return (
    <>
      <header className="sticky top-0 z-40 w-full border-b bg-background/80 backdrop-blur-sm">
        <div className="container mx-auto flex h-16 items-center justify-between px-4 md:px-6">
          <Button variant="outline" size="sm" asChild>
            <Link href="/">
              <ArrowLeft className="mr-2 size-4" />
              Back to Home
            </Link>
          </Button>
        </div>
      </header>
      <main>
        <RecommendationForm mode="bookClub" clubId={club.id} clubName={club.name} />
      </main>
    </>
  );
}
