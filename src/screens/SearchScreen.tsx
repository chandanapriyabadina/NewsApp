// src/screens/SearchScreen.tsx

import React, { useCallback, useRef, useState } from 'react';
import { View, FlatList, Text, TextInput, StyleSheet, TouchableOpacity, Keyboard, ActivityIndicator } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { performSearch, setSearchQuery, toggleBookmark } from '../store/slices/articlesSlice';
import ArticleCard from '../components/ArticleCard';
import { Article, RootStackParamList } from '../types';

type NavProp = NativeStackNavigationProp<RootStackParamList, 'MainTabs'>;

export default function SearchScreen() {
  const dispatch = useAppDispatch();
  const navigation = useNavigation<NavProp>();
  const { searchResults, searchQuery, isLoading, bookmarks } = useAppSelector(state => state.articles);
  const [inputValue, setInputValue] = useState(searchQuery);
  const debounceRef = useRef<NodeJS.Timeout | null>(null);
  const inputRef = useRef<TextInput>(null);

  const handleChange = useCallback((text: string) => {
    setInputValue(text);
    dispatch(setSearchQuery(text));
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      if (text.trim().length >= 2) dispatch(performSearch(text.trim()));
    }, 400);
  }, [dispatch]);

  const handleClear = useCallback(() => {
    setInputValue('');
    dispatch(setSearchQuery(''));
    inputRef.current?.focus();
  }, [dispatch]);

  const handleArticlePress = useCallback((article: Article) => {
    Keyboard.dismiss();
    navigation.navigate('ArticleDetail', { article });
  }, [navigation]);

  const handleBookmark = useCallback((article: Article) => { dispatch(toggleBookmark(article)); }, [dispatch]);
  const isBookmarked = useCallback((id: number) => bookmarks.some(b => b.id === id), [bookmarks]);
  const keyExtractor = useCallback((item: Article) => String(item.id), []);

  const renderItem = useCallback(({ item }: { item: Article }) => (
    <ArticleCard article={item} onPress={handleArticlePress}
      isBookmarked={isBookmarked(item.id)} onBookmark={handleBookmark} />
  ), [handleArticlePress, isBookmarked, handleBookmark]);

  const renderEmpty = () => {
    if (!inputValue.trim()) return (
      <View style={styles.hintContainer}>
        <Text style={styles.hintIcon}>🔍</Text>
        <Text style={styles.hintTitle}>Search Articles</Text>
        <Text style={styles.hintText}>Search by title, author, or category</Text>
      </View>
    );
    if (isLoading) return null;
    return (
      <View style={styles.hintContainer}>
        <Text style={styles.hintIcon}>😕</Text>
        <Text style={styles.hintTitle}>No results found</Text>
        <Text style={styles.hintText}>Try different keywords</Text>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Search</Text>
        <View style={styles.inputWrapper}>
          <Text style={styles.searchIcon}>🔍</Text>
          <TextInput ref={inputRef} style={styles.input} value={inputValue}
            onChangeText={handleChange} placeholder="Search articles, authors, categories..."
            placeholderTextColor="#AAA" autoCorrect={false} returnKeyType="search" />
          {inputValue.length > 0 && (
            <TouchableOpacity onPress={handleClear} style={styles.clearBtn}>
              <Text style={styles.clearIcon}>✕</Text>
            </TouchableOpacity>
          )}
        </View>
        {inputValue.trim().length > 0 && (
          <Text style={styles.resultsCount}>
            {isLoading ? 'Searching...' : `${searchResults.length} result${searchResults.length !== 1 ? 's' : ''}`}
          </Text>
        )}
      </View>
      {isLoading && inputValue.trim().length >= 2 && (
        <View style={styles.loadingRow}>
          <ActivityIndicator size="small" color="#1A73E8" />
          <Text style={styles.loadingText}>Searching...</Text>
        </View>
      )}
      <FlatList data={searchResults} keyExtractor={keyExtractor} renderItem={renderItem}
        contentContainerStyle={styles.listContent} ListEmptyComponent={renderEmpty}
        keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F9FA' },
  header: { backgroundColor: '#fff', paddingHorizontal: 16, paddingTop: 14, paddingBottom: 12,
    borderBottomWidth: 1, borderBottomColor: '#EFEFEF' },
  headerTitle: { fontSize: 24, fontWeight: '800', color: '#1A1A2E', marginBottom: 12, letterSpacing: -0.5 },
  inputWrapper: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F3F4F6',
    borderRadius: 12, paddingHorizontal: 12, height: 44 },
  searchIcon: { fontSize: 16, marginRight: 8 },
  input: { flex: 1, fontSize: 15, color: '#1A1A2E', height: '100%' },
  clearBtn: { padding: 4, marginLeft: 4 },
  clearIcon: { fontSize: 14, color: '#888' },
  resultsCount: { fontSize: 12, color: '#999', marginTop: 8 },
  loadingRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', padding: 12 },
  loadingText: { color: '#888', fontSize: 13, marginLeft: 8 },
  listContent: { paddingVertical: 8, paddingBottom: 20, flexGrow: 1 },
  hintContainer: { flex: 1, alignItems: 'center', paddingTop: 80 },
  hintIcon: { fontSize: 48, marginBottom: 12 },
  hintTitle: { fontSize: 18, fontWeight: '700', color: '#1A1A2E', marginBottom: 8 },
  hintText: { fontSize: 14, color: '#888', textAlign: 'center', lineHeight: 20, paddingHorizontal: 40 },
});