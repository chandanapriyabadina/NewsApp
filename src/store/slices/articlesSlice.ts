// src/store/slices/articlesSlice.ts

import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { Article, ArticlesState } from '../../types';
import { fetchArticles, searchArticles, TOTAL_POSTS, ITEMS_PER_PAGE } from '../../services/api';
import { saveArticles, loadArticles, saveBookmarks, loadBookmarks, savePage, loadPage } from '../../utils/storage';

export const hydrateFromStorage = createAsyncThunk(
  'articles/hydrateFromStorage',
  async () => {
    const [articles, bookmarks, page] = await Promise.all([
      loadArticles(), loadBookmarks(), loadPage(),
    ]);
    return { articles, bookmarks, page };
  }
);

export const loadInitialArticles = createAsyncThunk(
  'articles/loadInitial',
  async (_, { rejectWithValue }) => {
    try {
      return await fetchArticles(1);
    } catch (e: any) {
      return rejectWithValue(e.message || 'Failed to load articles');
    }
  }
);

export const loadMoreArticles = createAsyncThunk(
  'articles/loadMore',
  async (page: number, { rejectWithValue }) => {
    try {
      const articles = await fetchArticles(page);
      return { articles, page };
    } catch (e: any) {
      return rejectWithValue(e.message || 'Failed to load more');
    }
  }
);

export const performSearch = createAsyncThunk(
  'articles/search',
  async (query: string, { rejectWithValue }) => {
    try {
      if (!query.trim()) return [];
      return await searchArticles(query);
    } catch (e: any) {
      return rejectWithValue(e.message || 'Search failed');
    }
  }
);

const initialState: ArticlesState = {
  articles: [], bookmarks: [], searchResults: [],
  searchQuery: '', currentPage: 1,
  isLoading: false, isLoadingMore: false,
  hasMore: true, error: null, isHydrated: false,
};

const articlesSlice = createSlice({
  name: 'articles',
  initialState,
  reducers: {
    toggleBookmark: (state, action: PayloadAction<Article>) => {
      const idx = state.bookmarks.findIndex(b => b.id === action.payload.id);
      if (idx >= 0) state.bookmarks.splice(idx, 1);
      else state.bookmarks.push(action.payload);
      saveBookmarks(state.bookmarks);
    },
    setSearchQuery: (state, action: PayloadAction<string>) => {
      state.searchQuery = action.payload;
      if (!action.payload.trim()) state.searchResults = [];
    },
    clearError: (state) => { state.error = null; },
  },
  extraReducers: builder => {
    builder.addCase(hydrateFromStorage.fulfilled, (state, action) => {
      const { articles, bookmarks, page } = action.payload;
      if (articles && articles.length > 0) {
        state.articles = articles;
        state.currentPage = page;
        state.hasMore = articles.length < TOTAL_POSTS;
      }
      state.bookmarks = bookmarks;
      state.isHydrated = true;
    });
    builder.addCase(hydrateFromStorage.rejected, state => { state.isHydrated = true; });
    builder.addCase(loadInitialArticles.pending, state => { state.isLoading = true; state.error = null; });
    builder.addCase(loadInitialArticles.fulfilled, (state, action) => {
      state.isLoading = false;
      state.articles = action.payload;
      state.currentPage = 1;
      state.hasMore = ITEMS_PER_PAGE < TOTAL_POSTS;
      saveArticles(action.payload);
      savePage(1);
    });
    builder.addCase(loadInitialArticles.rejected, (state, action) => {
      state.isLoading = false;
      state.error = action.payload as string;
    });
    builder.addCase(loadMoreArticles.pending, state => { state.isLoadingMore = true; });
    builder.addCase(loadMoreArticles.fulfilled, (state, action) => {
      state.isLoadingMore = false;
      state.articles = [...state.articles, ...action.payload.articles];
      state.currentPage = action.payload.page;
      state.hasMore = state.articles.length < TOTAL_POSTS;
      saveArticles(state.articles);
      savePage(action.payload.page);
    });
    builder.addCase(loadMoreArticles.rejected, (state, action) => {
      state.isLoadingMore = false;
      state.error = action.payload as string;
    });
    builder.addCase(performSearch.pending, state => { state.isLoading = true; });
    builder.addCase(performSearch.fulfilled, (state, action) => {
      state.isLoading = false;
      state.searchResults = action.payload;
    });
    builder.addCase(performSearch.rejected, (state, action) => {
      state.isLoading = false;
      state.error = action.payload as string;
    });
  },
});

export const { toggleBookmark, setSearchQuery, clearError } = articlesSlice.actions;
export default articlesSlice.reducer;