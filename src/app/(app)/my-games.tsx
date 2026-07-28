import React, { useCallback } from 'react';
import {
  View, Text, FlatList, StyleSheet, useColorScheme, RefreshControl,
} from 'react-native';
import { useFocusEffect } from 'expo-router';
import { Colors } from '@/constants/theme';
import { useCourts } from '@/hooks/use-courts';
import { useUser } from '@/hooks/use-user';
import CourtCard from '@/components/CourtCard';
import { leavePost } from '@/store/courts';
import { CourtPost } from '@/types/court';

export default function MyGamesScreen() {
  const scheme = useColorScheme() ?? 'light';
  const colors = Colors[scheme === 'dark' ? 'dark' : 'light'];
  const { posts, loading, refresh } = useCourts();
  const { user } = useUser();

  useFocusEffect(useCallback(() => { refresh(); }, [refresh]));

  const myPosts = posts.filter(p =>
    user && (p.creatorId === user.id || p.players.some(pl => pl.id === user.id))
  );
  const hosting = myPosts.filter(p => user && p.creatorId === user.id);
  const joined = myPosts.filter(p => user && p.creatorId !== user.id && p.players.some(pl => pl.id === user.id));

  async function handleLeave(post: CourtPost) {
    if (!user) return;
    await leavePost(post.id, user.id);
    refresh();
  }

  const sections = [
    ...(hosting.length ? [{ type: 'header', id: 'h1', label: `HOSTING (${hosting.length})` }] : []),
    ...hosting.map(p => ({ type: 'post', id: p.id, post: p })),
    ...(joined.length ? [{ type: 'header', id: 'h2', label: `JOINED (${joined.length})` }] : []),
    ...joined.map(p => ({ type: 'post', id: p.id, post: p })),
  ];

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.topBar}>
        <Text style={[styles.title, { color: colors.accent, fontFamily: 'Anton_400Regular' }]}>MY GAMES</Text>
        <Text style={[styles.subtitle, { color: colors.textSecondary, fontFamily: 'PublicSans_400Regular' }]}>
          {user ? `Playing as ${user.name}` : ''}
        </Text>
      </View>

      <FlatList
        data={sections}
        keyExtractor={item => item.id}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={refresh} tintColor={colors.accent} />}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => {
          if (item.type === 'header') {
            return (
              <Text style={[styles.sectionHeader, { color: colors.accent, fontFamily: 'Anton_400Regular' }]}>
                {(item as any).label}
              </Text>
            );
          }
          return (
            <CourtCard
              post={(item as any).post}
              currentUserId={user?.id}
              onLeave={handleLeave}
            />
          );
        }}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyEmoji}>🏀</Text>
            <Text style={[styles.emptyTitle, { color: colors.text, fontFamily: 'Anton_400Regular' }]}>NO GAMES YET</Text>
            <Text style={[styles.emptyText, { color: colors.textSecondary, fontFamily: 'PublicSans_400Regular' }]}>
              Browse open courts and join a game,{'\n'}or post your own court.
            </Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  topBar: { paddingHorizontal: 20, paddingTop: 60, paddingBottom: 16 },
  title: { fontSize: 36, letterSpacing: 2 },
  subtitle: { fontSize: 14, marginTop: 2 },
  list: { paddingHorizontal: 20, paddingBottom: 100 },
  sectionHeader: { fontSize: 22, letterSpacing: 1, marginBottom: 12, marginTop: 4 },
  empty: { alignItems: 'center', marginTop: 80 },
  emptyEmoji: { fontSize: 52, marginBottom: 16 },
  emptyTitle: { fontSize: 28, marginBottom: 8, letterSpacing: 1 },
  emptyText: { fontSize: 15, textAlign: 'center', lineHeight: 22 },
});
