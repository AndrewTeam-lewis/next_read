import type { Book, BookClub } from '@/lib/types';

export const userBookshelf: Book[] = [
  {
    id: '1',
    title: 'Dune',
    author: 'Frank Herbert',
    coverUrl: 'https://picsum.photos/seed/dune/300/450',
    coverHint: 'sci-fi desert',
  },
  {
    id: '2',
    title: 'Project Hail Mary',
    author: 'Andy Weir',
    coverUrl: 'https://picsum.photos/seed/hailmary/300/450',
    coverHint: 'astronaut space',
  },
  {
    id: '3',
    title: 'The Hobbit',
    author: 'J.R.R. Tolkien',
    coverUrl: 'https://picsum.photos/seed/hobbit/300/450',
    coverHint: 'fantasy landscape',
  },
  {
    id: '4',
    title: '1984',
    author: 'George Orwell',
    coverUrl: 'https://picsum.photos/seed/1984/300/450',
    coverHint: 'dystopian eye',
  },
  {
    id: '5',
    title: 'Pride and Prejudice',
    author: 'Jane Austen',
    coverUrl: 'https://picsum.photos/seed/pride/300/450',
    coverHint: 'regency couple',
  },
  {
    id: '6',
    title: 'To Kill a Mockingbird',
    author: 'Harper Lee',
    coverUrl: 'https://picsum.photos/seed/mockingbird/300/450',
    coverHint: 'southern tree',
  },
];

export const friendBookshelf1: Book[] = [
    { id: '7', title: 'The Da Vinci Code', author: 'Dan Brown', coverUrl: 'https://picsum.photos/seed/davinci/300/450', coverHint: 'mystery symbol' },
    { id: '8', title: 'Sapiens: A Brief History of Humankind', author: 'Yuval Noah Harari', coverUrl: 'https://picsum.photos/seed/sapiens/300/450', coverHint: 'human evolution' },
    { id: '2', title: 'Project Hail Mary', author: 'Andy Weir', coverUrl: 'https://picsum.photos/seed/hailmary/300/450', coverHint: 'astronaut space' },
];

export const friendBookshelf2: Book[] = [
    { id: '1', title: 'Dune', author: 'Frank Herbert', coverUrl: 'https://picsum.photos/seed/dune/300/450', coverHint: 'sci-fi desert' },
    { id: '9', title: 'Atomic Habits', author: 'James Clear', coverUrl: 'https://picsum.photos/seed/habits/300/450', coverHint: 'gears brain' },
    { id: '5', title: 'Pride and Prejudice', author: 'Jane Austen', coverUrl: 'https://picsum.photos/seed/pride/300/450', coverHint: 'regency couple' },
];


export const bookClubs: BookClub[] = [
  {
    id: '1',
    name: 'The Page Turners',
    members: 8,
    avatars: [
      'https://picsum.photos/seed/avatar1/40/40',
      'https://picsum.photos/seed/avatar2/40/40',
      'https://picsum.photos/seed/avatar3/40/40',
      'https://picsum.photos/seed/avatar4/40/40',
    ],
    bookshelves: [
        userBookshelf.map(b => b.title),
        friendBookshelf1.map(b => b.title),
        friendBookshelf2.map(b => b.title),
    ]
  },
  {
    id: '2',
    name: 'Sci-Fi Explorers',
    members: 5,
    avatars: [
      'https://picsum.photos/seed/avatar5/40/40',
      'https://picsum.photos/seed/avatar6/40/40',
      'https://picsum.photos/seed/avatar7/40/40',
    ],
    bookshelves: [
        userBookshelf.filter(b => b.title === 'Dune' || b.title === 'Project Hail Mary').map(b => b.title),
        friendBookshelf1.filter(b => b.title === 'Project Hail Mary').map(b => b.title),
    ]
  },
];
