// src/screens/HomeScreen.tsx

import React, { useCallback, useEffect } from 'react';
import { View, FlatList, Text, StyleSheet, ActivityIndicator, TouchableOpacity, StatusBar, RefreshControl } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { loadInitialArticles, loadMoreArticles, toggleBookmark } from '../store/slices/articlesSlice';
import ArticleCard from '../components/ArticleCard';
import { LoadingSpinner, ErrorView } from '../components/LoadingSpinner';
import { Article, RootStackParamList } from '../types';

type NavProp = NativeStackNavigationProp<RootStackParamList, 'MainTabs'>;

export default function HomeScreen() {
  const dispatch = useAppDispatch();
  const navigation = useNavigation<NavProp>();
  const { articles, bookmarks, isLoading, isLoadingMore, hasMore, error, isHydrated, currentPage } =
    useAppSelector(state => state.articles);

  useEffect(() => {
    if (isHydrated && articles.length === 0) dispatch(loadInitialArticles());
  }, [isHydrated]);

  const handleRefresh = useCallback(() => { dispatch(loadInitialArticles()); }, [dispatch]);
  const handleLoadMore = useCallback(() => {
    if (!isLoadingMore && hasMore && !isLoading) dispatch(loadMoreArticles(currentPage + 1));
  }, [isLoadingMore, hasMore, isLoading, currentPage, dispatch]);
  const handleArticlePress = useCallback((article: Article) => {
    navigation.navigate('ArticleDetail', { article });
  }, [navigation]);
  const handleBookmark = useCallback((article: Article) => {
    dispatch(toggleBookmark(article));
  }, [dispatch]);
  const isBookmarked = useCallback((id: number) => bookmarks.some(b => b.id === id), [bookmarks]);
  const keyExtractor = useCallback((item: Article) => String(item.id), []);

  const renderItem = useCallback(({ item }: { item: Article }) => (
    <ArticleCard article={item} onPress={handleArticlePress}
      isBookmarked={isBookmarked(item.id)} onBookmark={handleBookmark} />
  ), [handleArticlePress, isBookmarked, handleBookmark]);

  const renderFooter = () => {
    if (!isLoadingMore) return null;
    return (
      <View style={styles.footerLoader}>
        <ActivityIndicator size="small" color="#1A73E8" />
        <Text style={styles.footerText}>Loading more articles...</Text>
      </View>
    );
  };

  const renderEmpty = () => {
    if (isLoading) return null;
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyIcon}>📰</Text>
        <Text style={styles.emptyText}>No articles yet</Text>
        <TouchableOpacity style={styles.loadBtn} onPress={handleRefresh}>
          <Text style={styles.loadBtnText}>Load Articles</Text>
        </TouchableOpacity>
      </View>
    );
  };

  if (!isHydrated || (isLoading && articles.length === 0)) return <LoadingSpinner message="Loading articles..." />;
  if (error && articles.length === 0) return <ErrorView message={error} onRetry={handleRefresh} />;

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#F8F9FA" />
      <View style={styles.header}>
        <Text style={styles.headerTitle}>NewsApp</Text>
        <Text style={styles.headerSubtitle}>Stay informed, stay ahead</Text>
      </View>
      <FlatList data={articles} keyExtractor={keyExtractor} renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        onEndReached={handleLoadMore} onEndReachedThreshold={0.4}
        ListFooterComponent={renderFooter} ListEmptyComponent={renderEmpty}
        refreshControl={<RefreshControl refreshing={isLoading && articles.length > 0}
          onRefresh={handleRefresh} colors={['#1A73E8']} />}
        showsVerticalScrollIndicator={false} removeClippedSubviews
        maxToRenderPerBatch={8} windowSize={10} initialNumToRender={5}
        getItemLayout={(_data, index) => ({ length: 310, offset: 310 * index, index })}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F9FA' },
  header: { backgroundColor: '#fff', paddingHorizontal: 20, paddingVertical: 14,
    borderBottomWidth: 1, borderBottomColor: '#EFEFEF' },
  headerTitle: { fontSize: 24, fontWeight: '800', color: '#1A1A2E', letterSpacing: -0.5 },
  headerSubtitle: { fontSize: 12, color: '#999', marginTop: 2 },
  listContent: { paddingVertical: 8, paddingBottom: 20 },
  footerLoader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 16 },
  footerText: { color: '#888', fontSize: 13, marginLeft: 8 },
  emptyContainer: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingTop: 80 },
  emptyIcon: { fontSize: 48, marginBottom: 12 },
  emptyText: { fontSize: 16, color: '#888', marginBottom: 20 },
  loadBtn: { backgroundColor: '#1A73E8', paddingHorizontal: 24, paddingVertical: 12, borderRadius: 8 },
  loadBtnText: { color: '#fff', fontWeight: '600', fontSize: 15 },
});