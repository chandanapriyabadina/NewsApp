// src/utils/storage.ts

import AsyncStorage from '@react-native-async-storage/async-storage';
import { Article } from '../types';

const KEYS = {
  ARTICLES: '@newsapp_articles',
  BOOKMARKS: '@newsapp_bookmarks',
  PAGE: '@newsapp_page',
};

export async function saveArticles(articles: Article[]): Promise<void> {
  try {
    await AsyncStorage.setItem(KEYS.ARTICLES, JSON.stringify(articles));
  } catch (e) { console.warn('Failed to save articles:', e); }
}

export async function loadArticles(): Promise<Article[] | null> {
  try {
    const data = await AsyncStorage.getItem(KEYS.ARTICLES);
    return data ? JSON.parse(data) : null;
  } catch (e) { return null; }
}

export async function saveBookmarks(bookmarks: Article[]): Promise<void> {
  try {
    await AsyncStorage.setItem(KEYS.BOOKMARKS, JSON.stringify(bookmarks));
  } catch (e) { console.warn('Failed to save bookmarks:', e); }
}

export async function loadBookmarks(): Promise<Article[]> {
  try {
    const data = await AsyncStorage.getItem(KEYS.BOOKMARKS);
    return data ? JSON.parse(data) : [];
  } catch (e) { return []; }
}

export async function savePage(page: number): Promise<void> {
  try {
    await AsyncStorage.setItem(KEYS.PAGE, String(page));
  } catch (e) { console.warn('Failed to save page:', e); }
}

export async function loadPage(): Promise<number> {
  try {
    const data = await AsyncStorage.getItem(KEYS.PAGE);
    return data ? parseInt(data, 10) : 1;
  } catch (e) { return 1; }
}