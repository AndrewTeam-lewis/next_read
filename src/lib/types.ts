export interface Book {
  id: string;
  title: string;
  author: string;
  coverUrl: string;
  coverHint: string;
}

export interface BookClub {
  id: string;
  name: string;
  members: number;
  avatars: string[];
  bookshelves: string[][];
}
