// src/types/index.ts

export interface Article {
  id: number;
  title: string;
  body: string;
  userId: number;
  author?: string;
  category?: string;
  publishedAt?: string;
  imageUrl?: string;
}

export interface Post {
  id: number;
  title: string;
  body: string;
  userId: number;
}

export interface User {
  id: number;
  name: string;
  username: string;
  email: string;
}

export type RootStackParamList = {
  MainTabs: undefined;
  ArticleDetail: { article: Article };
};

export type TabParamList = {
  Home: undefined;
  Search: undefined;
  Bookmarks: undefined;
};

export interface ArticlesState {
  articles: Article[];
  bookmarks: Article[];
  searchResults: Article[];
  searchQuery: string;
  currentPage: number;
  isLoading: boolean;
  isLoadingMore: boolean;
  hasMore: boolean;
  error: string | null;
  isHydrated: boolean;
}