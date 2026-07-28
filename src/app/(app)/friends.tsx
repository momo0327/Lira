import React, { useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, useColorScheme, FlatList,
  TextInput, TouchableOpacity, Alert, ActivityIndicator, Image, RefreshControl,
} from 'react-native';
import { useFocusEffect } from 'expo-router';
import { Colors } from '@/constants/theme';
import { useAuth } from '@/context/auth';
import { supabase } from '@/lib/supabase';
import {
  useFriends, sendFriendRequest, respondToRequest, removeFriend,
  getFriendshipStatus, Friendship,
} from '@/hooks/use-friends';
import { Profile } from '@/types/profile';

function avatarColor(name: string) {
  const palette = ['#CCFF00', '#6200EE', '#06B6D4', '#EC4899', '#10B981', '#F59E0B', '#3B82F6'];
  return palette[name.charCodeAt(0) % palette.length];
}

function Avatar({ profile, size = 44 }: { profile: Profile; size?: number }) {
  return profile.avatar_url ? (
    <Image source={{ uri: profile.avatar_url }} style={{ width: size, height: size, borderRadius: size / 2 }} />
  ) : (
    <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: avatarColor(profile.name ?? '?'), alignItems: 'center', justifyContent: 'center' }}>
      <Text style={{ color: '#1A1A1A', fontFamily: 'Anton_400Regular', fontSize: size * 0.38 }}>{(profile.name ?? '?')[0].toUpperCase()}</Text>
    </View>
  );
}

type Tab = 'friends' | 'requests' | 'find';

export default function FriendsScreen() {
  const scheme = useColorScheme() ?? 'light';
  const colors = Colors[scheme === 'dark' ? 'dark' : 'light'];
  const { user } = useAuth();
  const { friends, incoming, outgoing, loading, refresh } = useFriends(user?.id);

  const [tab, setTab] = useState<Tab>('friends');
  const [search, setSearch] = useState('');
  const [searchResults, setSearchResults] = useState<Profile[]>([]);
  const [searchStatuses, setSearchStatuses] = useState<Record<string, Friendship | null>>({});
  const [searching, setSearching] = useState(false);

  useFocusEffect(useCallback(() => { refresh(); }, [refresh]));

  async function handleSearch(query: string) {
    setSearch(query);
    if (query.trim().length < 2) { setSearchResults([]); return; }
    setSearching(true);
    try {
      const { data } = await supabase
        .from('profiles')
        .select('*')
        .ilike('name', `%${query}%`)
        .neq('id', user?.id)
        .limit(20);

      const results = (data ?? []) as Profile[];
      setSearchResults(results);

      const statuses: Record<string, Friendship | null> = {};
      await Promise.all(results.map(async p => {
        statuses[p.id] = await getFriendshipStatus(user!.id, p.id);
      }));
      setSearchStatuses(statuses);
    } finally {
      setSearching(false);
    }
  }

  async function handleSendRequest(receiverId: string, receiverName: string) {
    const error = await sendFriendRequest(user!.id, receiverId);
    if (error) Alert.alert('Error', error.message);
    else {
      Alert.alert('Request sent!', `Friend request sent to ${receiverName}.`);
      handleSearch(search);
      refresh();
    }
  }

  async function handleRespond(friendship: Friendship, status: 'accepted' | 'declined') {
    const error = await respondToRequest(friendship.id, status);
    if (error) Alert.alert('Error', error.message);
    else refresh();
  }

  async function handleRemove(friendship: Friendship) {
    const other = friendship.sender_id === user?.id ? friendship.receiver : friendship.sender;
    Alert.alert('Remove friend', `Remove ${other?.name} from friends?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Remove', style: 'destructive', onPress: async () => {
        await removeFriend(friendship.id);
        refresh();
      }},
    ]);
  }

  function getFriendProfile(f: Friendship): Profile | undefined {
    return f.sender_id === user?.id ? f.receiver : f.sender;
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.topBar}>
        <Text style={[styles.title, { color: colors.accent, fontFamily: 'Anton_400Regular' }]}>FRIENDS</Text>
        {incoming.length > 0 && (
          <View style={styles.badge}>
            <Text style={[styles.badgeText, { fontFamily: 'PublicSans_700Bold' }]}>{incoming.length}</Text>
          </View>
        )}
      </View>

      <View style={[styles.tabRow, { backgroundColor: colors.backgroundElement }]}>
        {([
          { key: 'friends', label: `Friends${friends.length ? ` (${friends.length})` : ''}` },
          { key: 'requests', label: `Requests${incoming.length ? ` (${incoming.length})` : ''}` },
          { key: 'find', label: 'Find' },
        ] as { key: Tab; label: string }[]).map(t => (
          <TouchableOpacity
            key={t.key}
            style={[styles.tabBtn, tab === t.key && { backgroundColor: colors.accent }]}
            onPress={() => setTab(t.key)}
          >
            <Text style={[styles.tabBtnText, { color: tab === t.key ? '#1A1A1A' : colors.textSecondary, fontFamily: 'PublicSans_600SemiBold' }]}>
              {t.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {tab === 'friends' && (
        <FlatList
          data={friends}
          keyExtractor={f => f.id}
          refreshControl={<RefreshControl refreshing={loading} onRefresh={refresh} tintColor={colors.accent} />}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => {
            const p = getFriendProfile(item);
            if (!p) return null;
            return (
              <View style={[styles.row, { backgroundColor: colors.backgroundElement }]}>
                <Avatar profile={p} />
                <View style={styles.rowInfo}>
                  <Text style={[styles.rowName, { color: colors.text, fontFamily: 'PublicSans_700Bold' }]}>{p.name}</Text>
                  <Text style={[styles.rowSub, { color: colors.textSecondary, fontFamily: 'PublicSans_400Regular' }]}>
                    {[p.position, p.skill_level, p.city].filter(Boolean).join(' · ')}
                  </Text>
                </View>
                <TouchableOpacity style={styles.removeBtn} onPress={() => handleRemove(item)}>
                  <Text style={[styles.removeBtnText, { fontFamily: 'PublicSans_600SemiBold' }]}>Remove</Text>
                </TouchableOpacity>
              </View>
            );
          }}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Text style={styles.emptyEmoji}>🤝</Text>
              <Text style={[styles.emptyTitle, { color: colors.text, fontFamily: 'Anton_400Regular' }]}>NO FRIENDS YET</Text>
              <Text style={[styles.emptyText, { color: colors.textSecondary, fontFamily: 'PublicSans_400Regular' }]}>Find players to add as friends</Text>
            </View>
          }
        />
      )}

      {tab === 'requests' && (
        <FlatList
          data={[...incoming, ...outgoing]}
          keyExtractor={f => f.id}
          refreshControl={<RefreshControl refreshing={loading} onRefresh={refresh} tintColor={colors.accent} />}
          contentContainerStyle={styles.list}
          ListHeaderComponent={
            incoming.length > 0 ? (
              <Text style={[styles.sectionHeader, { color: colors.accent, fontFamily: 'Anton_400Regular' }]}>INCOMING</Text>
            ) : null
          }
          renderItem={({ item }) => {
            const isIncoming = item.receiver_id === user?.id;
            const p = isIncoming ? item.sender : item.receiver;
            if (!p) return null;
            return (
              <View style={[styles.row, { backgroundColor: colors.backgroundElement }]}>
                <Avatar profile={p} />
                <View style={styles.rowInfo}>
                  <Text style={[styles.rowName, { color: colors.text, fontFamily: 'PublicSans_700Bold' }]}>{p.name}</Text>
                  <Text style={[styles.rowSub, { color: colors.textSecondary, fontFamily: 'PublicSans_400Regular' }]}>
                    {isIncoming ? 'Wants to be your friend' : 'Request sent'}
                  </Text>
                </View>
                {isIncoming ? (
                  <View style={styles.actionBtns}>
                    <TouchableOpacity style={styles.acceptBtn} onPress={() => handleRespond(item, 'accepted')}>
                      <Text style={[styles.acceptBtnText, { fontFamily: 'PublicSans_700Bold' }]}>Accept</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={[styles.declineBtn, { backgroundColor: colors.backgroundElement, borderWidth: 1, borderColor: '#333' }]} onPress={() => handleRespond(item, 'declined')}>
                      <Text style={[styles.declineBtnText, { color: colors.textSecondary, fontFamily: 'PublicSans_600SemiBold' }]}>Decline</Text>
                    </TouchableOpacity>
                  </View>
                ) : (
                  <View style={[styles.pendingBadge, { backgroundColor: colors.backgroundElement, borderWidth: 1, borderColor: '#333' }]}>
                    <Text style={[styles.pendingText, { color: colors.textSecondary, fontFamily: 'PublicSans_600SemiBold' }]}>Pending</Text>
                  </View>
                )}
              </View>
            );
          }}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Text style={styles.emptyEmoji}>📬</Text>
              <Text style={[styles.emptyTitle, { color: colors.text, fontFamily: 'Anton_400Regular' }]}>NO REQUESTS</Text>
              <Text style={[styles.emptyText, { color: colors.textSecondary, fontFamily: 'PublicSans_400Regular' }]}>You're all caught up</Text>
            </View>
          }
        />
      )}

      {tab === 'find' && (
        <View style={{ flex: 1 }}>
          <View style={[styles.searchBox, { backgroundColor: colors.backgroundElement }]}>
            <Text style={styles.searchIcon}>🔍</Text>
            <TextInput
              style={[styles.searchInput, { color: colors.text, fontFamily: 'PublicSans_400Regular' }]}
              placeholder="Search by name..."
              placeholderTextColor={colors.textSecondary}
              value={search}
              onChangeText={handleSearch}
              autoFocus
              selectionColor={colors.accent}
            />
            {searching && <ActivityIndicator size="small" color={colors.accent} />}
          </View>
          <FlatList
            data={searchResults}
            keyExtractor={p => p.id}
            contentContainerStyle={styles.list}
            renderItem={({ item }) => {
              const status = searchStatuses[item.id];
              const isFriend = status?.status === 'accepted';
              const isPending = status?.status === 'pending';
              const isSentByMe = status?.sender_id === user?.id;
              return (
                <View style={[styles.row, { backgroundColor: colors.backgroundElement }]}>
                  <Avatar profile={item} />
                  <View style={styles.rowInfo}>
                    <Text style={[styles.rowName, { color: colors.text, fontFamily: 'PublicSans_700Bold' }]}>{item.name}</Text>
                    <Text style={[styles.rowSub, { color: colors.textSecondary, fontFamily: 'PublicSans_400Regular' }]}>
                      {[item.position, item.skill_level, item.city].filter(Boolean).join(' · ')}
                    </Text>
                  </View>
                  {isFriend ? (
                    <View style={styles.friendBadge}>
                      <Text style={[styles.friendBadgeText, { fontFamily: 'PublicSans_700Bold' }]}>Friends ✓</Text>
                    </View>
                  ) : isPending ? (
                    <View style={[styles.pendingBadge, { backgroundColor: colors.backgroundElement, borderWidth: 1, borderColor: '#333' }]}>
                      <Text style={[styles.pendingText, { color: colors.textSecondary, fontFamily: 'PublicSans_600SemiBold' }]}>
                        {isSentByMe ? 'Sent' : 'Received'}
                      </Text>
                    </View>
                  ) : (
                    <TouchableOpacity style={styles.addBtn} onPress={() => handleSendRequest(item.id, item.name)}>
                      <Text style={[styles.addBtnText, { fontFamily: 'PublicSans_700Bold' }]}>+ Add</Text>
                    </TouchableOpacity>
                  )}
                </View>
              );
            }}
            ListEmptyComponent={
              search.length > 1 && !searching ? (
                <View style={styles.empty}>
                  <Text style={styles.emptyEmoji}>🔍</Text>
                  <Text style={[styles.emptyTitle, { color: colors.text, fontFamily: 'Anton_400Regular' }]}>NO PLAYERS FOUND</Text>
                </View>
              ) : search.length < 2 ? (
                <View style={styles.empty}>
                  <Text style={styles.emptyEmoji}>👥</Text>
                  <Text style={[styles.emptyTitle, { color: colors.text, fontFamily: 'Anton_400Regular' }]}>FIND BALLERS</Text>
                  <Text style={[styles.emptyText, { color: colors.textSecondary, fontFamily: 'PublicSans_400Regular' }]}>Search by name to add friends</Text>
                </View>
              ) : null
            }
          />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  topBar: { paddingHorizontal: 20, paddingTop: 60, paddingBottom: 16, flexDirection: 'row', alignItems: 'center', gap: 10 },
  title: { fontSize: 36, letterSpacing: 2 },
  badge: { backgroundColor: '#EF4444', borderRadius: 10, paddingHorizontal: 8, paddingVertical: 2 },
  badgeText: { color: '#fff', fontSize: 12 },
  tabRow: { flexDirection: 'row', marginHorizontal: 20, borderRadius: 12, marginBottom: 16, padding: 4 },
  tabBtn: { flex: 1, paddingVertical: 8, alignItems: 'center', borderRadius: 10 },
  tabBtnText: { fontSize: 12 },
  list: { paddingHorizontal: 20, paddingBottom: 100 },
  sectionHeader: { fontSize: 18, letterSpacing: 1, marginBottom: 10 },
  row: { flexDirection: 'row', alignItems: 'center', padding: 12, borderRadius: 14, marginBottom: 10, gap: 12 },
  rowInfo: { flex: 1 },
  rowName: { fontSize: 15 },
  rowSub: { fontSize: 12, marginTop: 2 },
  actionBtns: { flexDirection: 'row', gap: 8 },
  acceptBtn: { backgroundColor: '#CCFF00', borderRadius: 20, paddingHorizontal: 14, paddingVertical: 7 },
  acceptBtnText: { color: '#1A1A1A', fontSize: 13 },
  declineBtn: { borderRadius: 20, paddingHorizontal: 14, paddingVertical: 7 },
  declineBtnText: { fontSize: 13 },
  removeBtn: { borderRadius: 20, paddingHorizontal: 12, paddingVertical: 6, borderWidth: 1, borderColor: '#333' },
  removeBtnText: { color: '#EF4444', fontSize: 12 },
  addBtn: { backgroundColor: '#CCFF00', borderRadius: 20, paddingHorizontal: 14, paddingVertical: 7 },
  addBtnText: { color: '#1A1A1A', fontSize: 13 },
  pendingBadge: { borderRadius: 20, paddingHorizontal: 12, paddingVertical: 6 },
  pendingText: { fontSize: 12 },
  friendBadge: { backgroundColor: '#D1FAE5', borderRadius: 20, paddingHorizontal: 12, paddingVertical: 6 },
  friendBadgeText: { color: '#065F46', fontSize: 12 },
  searchBox: { flexDirection: 'row', alignItems: 'center', marginHorizontal: 20, borderRadius: 12, paddingHorizontal: 12, marginBottom: 12 },
  searchIcon: { fontSize: 16, marginRight: 8 },
  searchInput: { flex: 1, height: 44, fontSize: 15 },
  empty: { alignItems: 'center', marginTop: 60, paddingHorizontal: 40 },
  emptyEmoji: { fontSize: 48, marginBottom: 12 },
  emptyTitle: { fontSize: 24, marginBottom: 6, textAlign: 'center', letterSpacing: 1 },
  emptyText: { fontSize: 14, textAlign: 'center' },
});
