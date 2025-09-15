import Link from 'next/link';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ArrowLeft, BookOpen, Sparkles, UserPlus, Users } from 'lucide-react';
import { userBookshelf } from '@/lib/data';
import BookshelfScanner from '@/components/profile/bookshelf-scanner';

export default function ProfilePage() {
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
      <main className="container mx-auto py-12 px-4 md:px-6">
        <div className="flex flex-col items-center space-y-4 mb-12">
            <Image
                src="https://picsum.photos/seed/user-profile/128/128"
                alt="User Avatar"
                width={128}
                height={128}
                className="rounded-full"
                data-ai-hint="person avatar"
            />
            <h1 className="text-4xl font-bold font-headline">Alex Doe</h1>
            <p className="text-muted-foreground">Passionate reader and coffee enthusiast.</p>
        </div>

        <Tabs defaultValue="bookshelf" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="bookshelf">
              <BookOpen className="mr-2 size-4" /> My Bookshelf
            </TabsTrigger>
            <TabsTrigger value="following">
              <UserPlus className="mr-2 size-4" /> Following
            </TabsTrigger>
            <TabsTrigger value="followers">
              <Users className="mr-2 size-4" /> Followers
            </TabsTrigger>
          </TabsList>
          <TabsContent value="bookshelf" className="mt-8">
            <Card>
              <CardHeader>
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                    <div>
                        <CardTitle className="font-headline text-2xl">My Bookshelf</CardTitle>
                        <CardDescription>
                            Your personal collection of books you&apos;ve read or want to read.
                        </CardDescription>
                    </div>
                    <BookshelfScanner />
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-6">
                  {userBookshelf.map(book => (
                    <div key={book.id} className="group relative">
                      <Image
                        src={book.coverUrl}
                        alt={`Cover of ${book.title}`}
                        width={300}
                        height={450}
                        className="rounded-md shadow-md transition-transform duration-300 group-hover:scale-105"
                        data-ai-hint={book.coverHint}
                      />
                      <div className="mt-2 text-center">
                        <p className="font-semibold truncate">{book.title}</p>
                        <p className="text-sm text-muted-foreground">{book.author}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
          <TabsContent value="following">
            <div className="flex flex-col items-center justify-center h-64 text-center border-2 border-dashed rounded-lg">
                <p className="text-muted-foreground">You are not following anyone yet.</p>
            </div>
          </TabsContent>
          <TabsContent value="followers">
             <div className="flex flex-col items-center justify-center h-64 text-center border-2 border-dashed rounded-lg">
                <p className="text-muted-foreground">You have no followers yet.</p>
            </div>
          </TabsContent>
        </Tabs>
      </main>
    </>
  );
}
