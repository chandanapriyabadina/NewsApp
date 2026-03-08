// src/services/api.ts

import { Post, User, Article } from '../types';

const BASE_URL = 'https://jsonplaceholder.typicode.com';
const ITEMS_PER_PAGE = 10;

let usersCache: User[] | null = null;

const CATEGORIES = [
  'Technology', 'Science', 'Business', 'Health',
  'Sports', 'Entertainment', 'Politics', 'World',
];

const IMAGE_IDS = [
  10, 20, 30, 40, 50, 60, 70, 80, 90, 100,
  110, 120, 130, 140, 150, 160, 170, 180, 190, 200,
];

function enrichPost(post: Post, users: User[]): Article {
  const user = users.find(u => u.id === post.userId);
  const category = CATEGORIES[(post.id - 1) % CATEGORIES.length];
  const imageId = IMAGE_IDS[(post.id - 1) % IMAGE_IDS.length];
  const daysAgo = (post.id % 30) + 1;
  const date = new Date();
  date.setDate(date.getDate() - daysAgo);
  return {
    ...post,
    author: user ? user.name : 'Unknown Author',
    category,
    publishedAt: date.toISOString(),
    imageUrl: `https://picsum.photos/seed/${imageId}/800/400`,
  };
}

export async function fetchUsers(): Promise<User[]> {
  if (usersCache) return usersCache;
  const response = await fetch(`${BASE_URL}/users`);
  if (!response.ok) throw new Error('Failed to fetch users');
  const data: User[] = await response.json();
  usersCache = data;
  return data;
}

export async function fetchArticles(page: number): Promise<Article[]> {
  const start = (page - 1) * ITEMS_PER_PAGE;
  const response = await fetch(`${BASE_URL}/posts?_start=${start}&_limit=${ITEMS_PER_PAGE}`);
  if (!response.ok) throw new Error('Failed to fetch articles');
  const posts: Post[] = await response.json();
  const users = await fetchUsers();
  return posts.map(post => enrichPost(post, users));
}

export async function searchArticles(query: string): Promise<Article[]> {
  const response = await fetch(`${BASE_URL}/posts`);
  if (!response.ok) throw new Error('Failed to search articles');
  const posts: Post[] = await response.json();
  const users = await fetchUsers();
  const articles = posts.map(post => enrichPost(post, users));
  const lowerQuery = query.toLowerCase();
  return articles.filter(
    a =>
      a.title.toLowerCase().includes(lowerQuery) ||
      a.body.toLowerCase().includes(lowerQuery) ||
      (a.author && a.author.toLowerCase().includes(lowerQuery)) ||
      (a.category && a.category.toLowerCase().includes(lowerQuery))
  );
}

export const TOTAL_POSTS = 100;
export { ITEMS_PER_PAGE };