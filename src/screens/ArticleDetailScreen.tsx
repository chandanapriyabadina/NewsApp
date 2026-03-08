// src/screens/ArticleDetailScreen.tsx

import React, { useCallback } from 'react';
import { View, Text, ScrollView, Image, StyleSheet, TouchableOpacity, Share, Alert } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { toggleBookmark } from '../store/slices/articlesSlice';
import { RootStackParamList } from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'ArticleDetail'>;

function formatDate(iso?: string): string {
  if (!iso) return '';
  const d = new Date(iso);
  return d.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
}

export default function ArticleDetailScreen({ route, navigation }: Props) {
  const { article } = route.params;
  const dispatch = useAppDispatch();
  const bookmarks = useAppSelector(state => state.articles.bookmarks);
  const isBookmarked = bookmarks.some(b => b.id === article.id);

  const handleBookmark = useCallback(() => { dispatch(toggleBookmark(article)); }, [dispatch, article]);
  const handleShare = useCallback(async () => {
    try {
      await Share.share({ message: `${article.title}\n\nRead more on NewsApp`, title: article.title });
    } catch (e) { Alert.alert('Error', 'Unable to share article'); }
  }, [article]);

  const fullBody = `${article.body}\n\n${article.body}\n\n${article.body}`;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        <View style={styles.headerActions}>
          <TouchableOpacity onPress={handleShare} style={styles.actionBtn}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
            <Text style={styles.actionIcon}>⬆</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={handleBookmark} style={styles.actionBtn}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
            <Text style={[styles.actionIcon, isBookmarked && styles.bookmarked]}>
              {isBookmarked ? '★' : '☆'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <Image source={{ uri: article.imageUrl }} style={styles.heroImage} resizeMode="cover" />
        <View style={styles.body}>
          <View style={styles.metaRow}>
            <View style={styles.categoryBadge}>
              <Text style={styles.categoryText}>{article.category}</Text>
            </View>
            <Text style={styles.date}>{formatDate(article.publishedAt)}</Text>
          </View>
          <Text style={styles.title}>{article.title.charAt(0).toUpperCase() + article.title.slice(1)}</Text>
          <View style={styles.authorRow}>
            <View style={styles.authorAvatar}>
              <Text style={styles.avatarText}>{article.author?.charAt(0).toUpperCase()}</Text>
            </View>
            <View>
              <Text style={styles.authorName}>{article.author}</Text>
              <Text style={styles.authorLabel}>Author</Text>
            </View>
          </View>
          <View style={styles.divider} />
          <Text style={styles.articleBody}>{fullBody}</Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 16, paddingVertical: 12, backgroundColor: '#fff',
    borderBottomWidth: 1, borderBottomColor: '#EFEFEF' },
  backBtn: { padding: 4 },
  backIcon: { fontSize: 22, color: '#1A1A2E' },
  headerActions: { flexDirection: 'row', gap: 16 },
  actionBtn: { padding: 4, marginLeft: 12 },
  actionIcon: { fontSize: 22, color: '#555' },
  bookmarked: { color: '#F4B942' },
  scroll: { flex: 1 },
  scrollContent: { paddingBottom: 40 },
  heroImage: { width: '100%', height: 240, backgroundColor: '#e8e8e8' },
  body: { padding: 20 },
  metaRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 },
  categoryBadge: { backgroundColor: '#E8F4FD', paddingHorizontal: 12, paddingVertical: 4, borderRadius: 20 },
  categoryText: { color: '#1A73E8', fontSize: 12, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.8 },
  date: { color: '#999', fontSize: 12 },
  title: { fontSize: 22, fontWeight: '800', color: '#1A1A2E', lineHeight: 30, marginBottom: 16 },
  authorRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 16 },
  authorAvatar: { width: 38, height: 38, borderRadius: 19, backgroundColor: '#1A73E8',
    alignItems: 'center', justifyContent: 'center', marginRight: 10 },
  avatarText: { color: '#fff', fontWeight: '700', fontSize: 16 },
  authorName: { fontSize: 14, fontWeight: '600', color: '#1A1A2E' },
  authorLabel: { fontSize: 11, color: '#999', marginTop: 1 },
  divider: { height: 1, backgroundColor: '#EFEFEF', marginBottom: 16 },
  articleBody: { fontSize: 16, color: '#333', lineHeight: 26 },
});