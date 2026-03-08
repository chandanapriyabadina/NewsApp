// src/screens/BookmarksScreen.tsx

import React, { useCallback } from 'react';
import { View, FlatList, Text, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { toggleBookmark } from '../store/slices/articlesSlice';
import ArticleCard from '../components/ArticleCard';
import { Article, RootStackParamList } from '../types';

type NavProp = NativeStackNavigationProp<RootStackParamList, 'MainTabs'>;

export default function BookmarksScreen() {
  const dispatch = useAppDispatch();
  const navigation = useNavigation<NavProp>();
  const bookmarks = useAppSelector(state => state.articles.bookmarks);

  const handleArticlePress = useCallback((article: Article) => {
    navigation.navigate('ArticleDetail', { article });
  }, [navigation]);

  const handleRemoveBookmark = useCallback((article: Article) => {
    dispatch(toggleBookmark(article));
  }, [dispatch]);

  const keyExtractor = useCallback((item: Article) => String(item.id), []);

  const renderItem = useCallback(({ item }: { item: Article }) => (
    <ArticleCard article={item} onPress={handleArticlePress}
      isBookmarked={true} onBookmark={handleRemoveBookmark} />
  ), [handleArticlePress, handleRemoveBookmark]);

  const renderEmpty = () => (
    <View style={styles.emptyContainer}>
      <Text style={styles.emptyIcon}>☆</Text>
      <Text style={styles.emptyTitle}>No bookmarks yet</Text>
      <Text style={styles.emptyText}>Tap the star icon on any article to save it here</Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Bookmarks</Text>
        {bookmarks.length > 0 && <Text style={styles.countBadge}>{bookmarks.length} saved</Text>}
      </View>
      <FlatList data={bookmarks} keyExtractor={keyExtractor} renderItem={renderItem}
        contentContainerStyle={[styles.listContent, bookmarks.length === 0 && styles.listContentEmpty]}
        ListEmptyComponent={renderEmpty} showsVerticalScrollIndicator={false} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F9FA' },
  header: { backgroundColor: '#fff', paddingHorizontal: 20, paddingVertical: 14,
    borderBottomWidth: 1, borderBottomColor: '#EFEFEF', flexDirection: 'row',
    alignItems: 'center', justifyContent: 'space-between' },
  headerTitle: { fontSize: 24, fontWeight: '800', color: '#1A1A2E', letterSpacing: -0.5 },
  countBadge: { backgroundColor: '#FFF3CD', color: '#856404', paddingHorizontal: 10,
    paddingVertical: 4, borderRadius: 12, fontSize: 12, fontWeight: '600' },
  listContent: { paddingVertical: 8, paddingBottom: 20 },
  listContentEmpty: { flexGrow: 1 },
  emptyContainer: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingTop: 80 },
  emptyIcon: { fontSize: 56, marginBottom: 16, color: '#F4B942' },
  emptyTitle: { fontSize: 18, fontWeight: '700', color: '#1A1A2E', marginBottom: 8 },
  emptyText: { fontSize: 14, color: '#888', textAlign: 'center', lineHeight: 20, paddingHorizontal: 48 },
});