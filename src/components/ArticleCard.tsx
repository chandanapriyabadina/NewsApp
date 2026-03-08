// src/components/ArticleCard.tsx

import React, { memo } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Image } from 'react-native';
import { Article } from '../types';

interface Props {
  article: Article;
  onPress: (article: Article) => void;
  isBookmarked?: boolean;
  onBookmark?: (article: Article) => void;
}

function formatDate(iso?: string): string {
  if (!iso) return '';
  const d = new Date(iso);
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

function ArticleCard({ article, onPress, isBookmarked, onBookmark }: Props) {
  return (
    <TouchableOpacity style={styles.card} onPress={() => onPress(article)} activeOpacity={0.85}>
      <Image source={{ uri: article.imageUrl }} style={styles.image} resizeMode="cover" />
      <View style={styles.content}>
        <View style={styles.meta}>
          <View style={styles.categoryBadge}>
            <Text style={styles.categoryText}>{article.category}</Text>
          </View>
          <Text style={styles.date}>{formatDate(article.publishedAt)}</Text>
        </View>
        <Text style={styles.title} numberOfLines={2}>
          {article.title.charAt(0).toUpperCase() + article.title.slice(1)}
        </Text>
        <Text style={styles.body} numberOfLines={2}>{article.body}</Text>
        <View style={styles.footer}>
          <Text style={styles.author}>By {article.author}</Text>
          {onBookmark && (
            <TouchableOpacity onPress={() => onBookmark(article)} style={styles.bookmarkBtn}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
              <Text style={[styles.bookmarkIcon, isBookmarked && styles.bookmarkedIcon]}>
                {isBookmarked ? '★' : '☆'}
              </Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: '#fff', borderRadius: 12, marginHorizontal: 16, marginVertical: 8,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08,
    shadowRadius: 8, elevation: 3, overflow: 'hidden' },
  image: { width: '100%', height: 180, backgroundColor: '#e8e8e8' },
  content: { padding: 14 },
  meta: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 },
  categoryBadge: { backgroundColor: '#E8F4FD', paddingHorizontal: 10, paddingVertical: 3, borderRadius: 20 },
  categoryText: { color: '#1A73E8', fontSize: 11, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.5 },
  date: { color: '#999', fontSize: 12 },
  title: { fontSize: 16, fontWeight: '700', color: '#1A1A2E', lineHeight: 22, marginBottom: 6 },
  body: { fontSize: 13, color: '#666', lineHeight: 19, marginBottom: 10 },
  footer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  author: { fontSize: 12, color: '#444', fontWeight: '500' },
  bookmarkBtn: { padding: 4 },
  bookmarkIcon: { fontSize: 22, color: '#ccc' },
  bookmarkedIcon: { color: '#F4B942' },
});

export default memo(ArticleCard);