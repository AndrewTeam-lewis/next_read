'use client';

import { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Sparkles,
  Users,
  LogIn,
  LogOut,
} from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { bookClubs } from '@/lib/data';
import Image from 'next/image';

const features = [
  {
    icon: <Sparkles className="size-8 text-primary" />,
    title: 'Get a Quick Recommendation',
    description:
      'No account needed. Just enter a few books you like and get instant suggestions tailored to your taste.',
    href: '/recommendations/quick',
    authRequired: false,
  },
  {
    icon: <BookOpen className="size-8 text-primary" />,
    title: 'Find My Next Read',
    description:
      "Leverage your personal Bookshelf to get deep, personalized recommendations based on your entire reading history.",
    href: '/recommendations/personalized',
    authRequired: true,
  },
];

export default function Home() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  return (
    <div className="flex min-h-screen w-full flex-col">
      <header className="sticky top-0 z-40 w-full border-b bg-background/80 backdrop-blur-sm">
        <div className="container mx-auto flex h-16 items-center justify-between px-4 md:px-6">
          <Link href="/" className="flex items-center gap-2">
            <BookOpen className="size-6 text-primary" />
            <span className="text-xl font-bold font-headline text-foreground">
              Next Read
            </span>
          </Link>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsLoggedIn(!isLoggedIn)}
          >
            {isLoggedIn ? (
              <>
                <LogOut className="mr-2 size-4" /> Logout
              </>
            ) : (
              <>
                <LogIn className="mr-2 size-4" /> Login
              </>
            )}
          </Button>
        </div>
      </header>
      <main className="flex-1">
        <section className="w-full py-12 md:py-24 lg:py-32">
          <div className="container mx-auto px-4 text-center md:px-6">
            <div className="flex flex-col items-center space-y-4">
              <h1 className="text-4xl font-bold tracking-tighter sm:text-5xl md:text-6xl font-headline">
                Discover Your Next Favorite Book
              </h1>
              <p className="max-w-[700px] text-muted-foreground md:text-xl">
                Next Read is your personal literary discovery engine. Get quick
                suggestions, deep personalized recommendations, or find the
                perfect book for your club.
              </p>
            </div>
          </div>
        </section>

        <section className="w-full bg-secondary/50 py-12 md:py-24 lg:py-32">
          <div className="container mx-auto grid gap-12 px-4 md:px-6">
            <div className="grid gap-8 md:grid-cols-2">
              {features.map((feature) => {
                const disabled = feature.authRequired && !isLoggedIn;
                return (
                  <Card
                    key={feature.title}
                    className={`flex flex-col transition-all duration-300 ${
                      disabled ? 'opacity-50' : 'hover:shadow-lg'
                    }`}
                  >
                    <CardHeader className="flex flex-row items-start gap-4">
                      {feature.icon}
                      <div className="flex-1 space-y-1">
                        <CardTitle className="font-headline text-2xl">
                          {feature.title}
                        </CardTitle>
                        <CardDescription>
                          {feature.description}
                        </CardDescription>
                      </div>
                    </CardHeader>
                    <CardFooter className="mt-auto">
                      <Button
                        asChild
                        className="w-full"
                        disabled={disabled}
                        aria-disabled={disabled}
                      >
                        <Link href={disabled ? '#' : feature.href}>
                          Start Discovering <ArrowRight className="ml-2 size-4" />
                        </Link>
                      </Button>
                    </CardFooter>
                  </Card>
                );
              })}
            </div>

            {isLoggedIn && (
              <div className="space-y-8">
                <div className="flex flex-col items-center text-center">
                  <h2 className="text-3xl font-bold tracking-tighter sm:text-4xl font-headline">
                    My Book Clubs
                  </h2>
                  <p className="max-w-[700px] text-muted-foreground md:text-xl">
                    Get recommendations based on the collective taste of your
                    friends.
                  </p>
                </div>
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {bookClubs.map((club) => (
                    <Card
                      key={club.id}
                      className="overflow-hidden transition-all duration-300 hover:shadow-lg"
                    >
                      <CardHeader>
                        <div className="flex items-center gap-2 text-primary">
                          <Users className="size-5" />
                          <CardTitle className="font-headline">
                            {club.name}
                          </CardTitle>
                        </div>
                        <CardDescription>
                          {club.members} members
                        </CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="flex -space-x-2 overflow-hidden">
                          {club.avatars.map((avatar, index) => (
                            <Image
                              key={index}
                              src={avatar}
                              alt={`Member ${index + 1}`}
                              width={32}
                              height={32}
                              className="inline-block rounded-full ring-2 ring-background"
                              data-ai-hint="person avatar"
                            />
                          ))}
                        </div>
                      </CardContent>
                      <CardFooter>
                        <Button asChild className="w-full" variant="secondary">
                          <Link href={`/recommendations/book-club/${club.id}`}>
                            Get Club Recommendations
                            <ArrowRight className="ml-2 size-4" />
                          </Link>
                        </Button>
                      </CardFooter>
                    </Card>
                  ))}
                </div>
                 <div className="text-center">
                  <Button variant="outline">
                    <Users className="mr-2" /> Create New Club
                  </Button>
                </div>
              </div>
            )}
          </div>
        </section>
        
        <section className="w-full py-12 md:py-24 lg:py-32">
          <div className="container mx-auto px-4 md:px-6">
            <Card className="bg-primary text-primary-foreground">
              <div className="flex flex-col items-center justify-between gap-6 p-8 md:flex-row md:p-12">
                <div className="space-y-2 text-center md:text-left">
                  <Badge variant="secondary" className="bg-accent text-accent-foreground">Next Read Pro</Badge>
                  <h3 className="text-3xl font-bold font-headline">Scan Your Bookshelf</h3>
                  <p className="max-w-md text-primary-foreground/80">
                    Go premium to instantly add books to your virtual shelf by scanning your physical books with your camera.
                  </p>
                </div>
                <Button size="lg" variant="secondary" className="flex-shrink-0" asChild>
                  <Link href="/profile">
                    <Sparkles className="mr-2 size-5" />
                    Unlock Pro
                  </Link>
                </Button>
              </div>
            </Card>
          </div>
        </section>
      </main>
      <footer className="border-t">
        <div className="container mx-auto flex items-center justify-between p-4 text-sm text-muted-foreground md:px-6">
          <p>&copy; 2024 Next Read. All rights reserved.</p>
          <nav className="flex gap-4">
            <Link href="#" className="hover:underline">Privacy</Link>
            <Link href="#" className="hover:underline">Terms</Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}
