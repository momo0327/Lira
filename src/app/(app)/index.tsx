import { useState, useCallback, useMemo } from 'react';
import {
  View, Text, FlatList, StyleSheet, useColorScheme,
  RefreshControl, TouchableOpacity, Modal, ScrollView, Alert,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFocusEffect } from 'expo-router';
import { format, formatDistanceToNowStrict } from 'date-fns';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '@/constants/theme';
import { useCourts } from '@/hooks/use-courts';
import { useAuth } from '@/context/auth';
import { joinPost, leavePost } from '@/store/courts';
import { CourtPost } from '@/types/court';
import CourtCard from '@/components/CourtCard';

function avatarColor(name: string): string {
  const palette = ['#CCFF00', '#6200EE', '#06B6D4', '#EC4899', '#10B981', '#F59E0B', '#3B82F6'];
  return palette[name.charCodeAt(0) % palette.length];
}

function CourtDetailModal({
  post,
  visible,
  currentUserId,
  hasProfile,
  onClose,
  onJoin,
  onLeave,
}: {
  post: CourtPost | null;
  visible: boolean;
  currentUserId?: string;
  hasProfile: boolean;
  onClose: () => void;
  onJoin: (p: CourtPost) => void;
  onLeave: (p: CourtPost) => void;
}) {
  const insets = useSafeAreaInsets();
  const isDark = useColorScheme() === 'dark';

  if (!post) return null;

  const spotsLeft = post.playersNeeded - post.players.length;
  const isFull = spotsLeft <= 0;
  const hasJoined = !!currentUserId && post.players.some(p => p.id === currentUserId);
  const isCreator = currentUserId === post.creatorId;
  const gameDate = new Date(post.gameTime);
  const endsIn = formatDistanceToNowStrict(gameDate, { addSuffix: false });

  const mapBg = isDark ? '#2A2A2A' : '#2A2A2A';

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="fullScreen" onRequestClose={onClose}>
      <View style={[styles.modalContainer, { backgroundColor: '#111317' }]}>
        <View style={[styles.handleRow, { paddingTop: insets.top + 8 }]}>
          <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
            <Ionicons name="close" size={20} color="#FFFFFF" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.shareBtn}>
            <Ionicons name="share-outline" size={20} color="#FFFFFF" />
          </TouchableOpacity>
        </View>

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: insets.bottom + 100 }}>
          {/* Header */}
          <View style={styles.detailHeader}>
            <Text style={[styles.detailCourtName, { color: '#FFFFFF' }]}>{post.courtName.toUpperCase()}</Text>
            <View style={styles.addressRow}>
              <Ionicons name="location-sharp" size={14} color="#9090A0" />
              <Text style={[styles.detailAddress, { color: '#9090A0' }]}>{post.address}</Text>
            </View>

            <View style={styles.playerCountRow}>
              <View style={styles.avatarStack}>
                {post.players.slice(0, 5).map((p, i) => (
                  <View
                    key={p.id}
                    style={[styles.playerAvatar, { marginLeft: i === 0 ? 0 : -10, backgroundColor: avatarColor(p.name), borderColor: '#111317' }]}
                  >
                    <Text style={styles.playerAvatarText}>{p.name[0].toUpperCase()}</Text>
                  </View>
                ))}
                {post.players.length > 5 && (
                  <View style={[styles.playerAvatar, { marginLeft: -10, backgroundColor: '#2A2A2A', borderColor: '#111317' }]}>
                    <Text style={[styles.playerAvatarText, { color: '#9090A0' }]}>+{post.players.length - 5}</Text>
                  </View>
                )}
              </View>
              <Text style={[styles.onCourtLabel, { color: '#9090A0' }]}>{post.players.length} PLAYERS ON COURT</Text>
            </View>
          </View>

          {/* Map section */}
          <View style={styles.mapSection}>
            {/* Time row above map */}
            <View style={styles.mapTimeRow}>
              <View style={styles.mapTimeBadge}>
                <Text style={styles.mapTimeLabel}>START</Text>
                <Text style={styles.mapTimeValue}>{format(gameDate, 'HH:mm')}</Text>
              </View>
              <View style={styles.mapTimeDivider} />
              <View style={styles.mapTimeBadge}>
                <Text style={styles.mapTimeLabel}>END</Text>
                <Text style={styles.mapTimeValue}>{format(new Date(gameDate.getTime() + 90 * 60 * 1000), 'HH:mm')}</Text>
              </View>
            </View>

            {/* Map placeholder */}
            <View style={[styles.mapPlaceholder, { backgroundColor: mapBg }]} />

            {/* Address card below map */}
            <View style={styles.mapAddressCard}>
              <View style={styles.mapAddressIcon}>
                <Ionicons name="location-sharp" size={18} color="#CFBDFF" />
              </View>
              <View>
                <Text style={styles.mapAddressName}>{post.courtName}</Text>
                <Text style={styles.mapAddressText}>{post.address}</Text>
              </View>
            </View>
          </View>

          {/* Info grid */}
          <View style={styles.infoGrid}>
            <View style={styles.infoGridRow}>
              <View style={styles.infoGridCard}>
                <Ionicons name="trending-up" size={22} color="#CCFF00" />
                <View style={styles.infoGridBottom}>
                  <Text style={styles.infoGridLabel}>SKILL LEVEL</Text>
                  <Text style={styles.infoGridValue}>ALL LEVELS</Text>
                </View>
              </View>
              <View style={styles.infoGridCard}>
                <Ionicons name="people" size={22} color="#CCFF00" />
                <View style={styles.infoGridBottom}>
                  <Text style={styles.infoGridLabel}>SPOTS LEFT</Text>
                  <Text style={[styles.infoGridValue, { color: isFull ? '#EF4444' : '#CCFF00' }]}>
                    {isFull ? 'FULL' : `0${spotsLeft} SPOTS`}
                  </Text>
                </View>
              </View>
            </View>
            <View style={styles.infoGridRow}>
              <View style={styles.infoGridCard}>
                <Ionicons name="hourglass-outline" size={22} color="#9090A0" />
                <View style={styles.infoGridBottom}>
                  <Text style={styles.infoGridLabel}>DATE</Text>
                  <Text style={styles.infoGridValue}>{format(gameDate, 'EEE d MMM').toUpperCase()}</Text>
                </View>
              </View>
              <View style={styles.infoGridCard}>
                <Ionicons name="time-outline" size={22} color="#9090A0" />
                <View style={styles.infoGridBottom}>
                  <Text style={styles.infoGridLabel}>STARTS IN</Text>
                  <Text style={styles.infoGridValue}>{endsIn.toUpperCase()}</Text>
                </View>
              </View>
            </View>
          </View>

          {/* Current roster */}
          <View style={styles.rosterSection}>
            <View style={styles.rosterHeader}>
              <Text style={[styles.rosterTitle, { color: '#FFFFFF' }]}>CURRENT ROSTER</Text>
              <Text style={[styles.rosterMax, { color: '#CFBDFF' }]}>{post.players.length}/{post.playersNeeded} MAX</Text>
            </View>
            {post.players.map((p, i) => (
              <View key={p.id} style={styles.rosterCard}>
                <View style={[styles.rosterAvatar, { backgroundColor: avatarColor(p.name), borderWidth: 2, borderColor: 'rgba(207,189,255,0.4)' }]}>
                  <Text style={styles.rosterAvatarText}>{p.name[0].toUpperCase()}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.rosterName}>{p.name}</Text>
                  <Text style={styles.rosterSub}>
                    {p.id === post.creatorId ? 'ORGANIZER' : `PLAYER · #${i + 1}`}
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={18} color="#444" />
              </View>
            ))}
          </View>

        </ScrollView>

        {/* Sticky join button */}
        {!isCreator && hasProfile && (
          <View style={[styles.stickyBtn, { paddingBottom: insets.bottom + 16, backgroundColor: '#111317', borderTopColor: 'rgba(207,189,255,0.1)' }]}>
            <TouchableOpacity
              style={[styles.joinBtn, hasJoined && styles.leaveBtn, isFull && !hasJoined && styles.fullBtn]}
              onPress={() => hasJoined ? onLeave(post) : onJoin(post)}
              disabled={isFull && !hasJoined}
            >
              <Text style={[styles.joinBtnText, hasJoined && { color: '#fff' }]}>
                {hasJoined ? 'LEAVE GAME' : isFull ? 'COURT FULL' : 'JOIN GAME'}
              </Text>
              {!hasJoined && !isFull && <Ionicons name="flash" size={18} color="#1A1A1A" style={{ marginLeft: 8 }} />}
            </TouchableOpacity>
          </View>
        )}
      </View>
    </Modal>
  );
}

export default function FeedScreen() {
  const scheme = useColorScheme() ?? 'light';
  const colors = Colors[scheme === 'dark' ? 'dark' : 'light'];
  const { posts, loading, refresh } = useCourts();
  const { user, profile } = useAuth();
  const userCity = profile?.city?.toLowerCase() ?? '';
  const [selected, setSelected] = useState<CourtPost | null>(null);

  useFocusEffect(useCallback(() => { refresh(); }, [refresh]));

  const firstName = (profile?.name ?? '').split(' ')[0] || 'baller';

  const filtered = posts
    .filter(p => !userCity || p.address.toLowerCase().includes(userCity) || p.courtName.toLowerCase().includes(userCity))
    .sort((a, b) => new Date(a.gameTime).getTime() - new Date(b.gameTime).getTime());

  async function handleJoin(post: CourtPost) {
    if (!user || !profile) return;
    const updated = await joinPost(post.id, { id: user.id, name: profile.name, joinedAt: new Date().toISOString() });
    if (updated) { setSelected(updated); refresh(); }
  }

  async function handleLeave(post: CourtPost) {
    if (!user) return;
    Alert.alert('Leave game?', 'Are you sure you want to leave this game?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Leave', style: 'destructive', onPress: async () => {
          const updated = await leavePost(post.id, user.id);
          if (updated) { setSelected(null); refresh(); }
        },
      },
    ]);
  }

  const selectedUpdated = selected ? posts.find(p => p.id === selected.id) ?? selected : null;

  const activityItems = useMemo(() => {
    const now = Date.now();
    const cutoff = now - 24 * 60 * 60 * 1000;
    const events: { id: string; playerName: string; courtName: string; joinedAt: number; verb: string }[] = [];
    for (const post of posts) {
      for (const player of post.players) {
        const t = new Date(player.joinedAt).getTime();
        if (t >= cutoff) {
          events.push({ id: `${post.id}-${player.id}`, playerName: player.name, courtName: post.courtName, joinedAt: t, verb: player.id === post.creatorId ? 'is hosting' : 'joined' });
        }
      }
    }
    return events.sort((a, b) => b.joinedAt - a.joinedAt).slice(0, 5);
  }, [posts]);

  function timeAgo(ts: number): string {
    const diff = Math.floor((Date.now() - ts) / 1000);
    if (diff < 60) return `${diff}s ago`;
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    return `${Math.floor(diff / 3600)}h ago`;
  }

  const activityFeed = activityItems.length > 0 ? (
    <View style={{ marginTop: 24 }}>
      <Text style={[styles.sectionLabel, { color: colors.text, fontSize: 20, fontFamily: 'Anton_400Regular', letterSpacing: 0.5, marginBottom: 12 }]}>
        ACTIVITY FEED
      </Text>
      <View style={styles.activityCard}>
        {activityItems.map((item, i) => (
          <View key={item.id} style={[styles.activityRow, i < activityItems.length - 1 && styles.activityRowBorder, { borderBottomColor: 'rgba(98,0,238,0.08)' }]}>
            <View style={[styles.activityAvatar, { backgroundColor: avatarColor(item.playerName) }]}>
              <Text style={styles.activityAvatarText}>{item.playerName[0].toUpperCase()}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.activityText, { color: colors.text }]}>
                <Text style={{ fontFamily: 'PublicSans_700Bold' }}>{item.playerName}</Text>
                <Text style={{ fontFamily: 'PublicSans_400Regular' }}> {item.verb} </Text>
                <Text style={{ fontFamily: 'PublicSans_700Bold', color: '#6200EE' }}>{item.courtName}</Text>
              </Text>
              <Text style={[styles.activityTime, { color: colors.textSecondary }]}>{timeAgo(item.joinedAt)}</Text>
            </View>
          </View>
        ))}
      </View>
    </View>
  ) : null;

  const listHeader = (
    <>
      <View style={styles.topBar}>
        <View style={{ flex: 1 }}>
          <Text style={[styles.greetingHej, { color: colors.text }]}>HEJ</Text>
          <Text style={[styles.greetingName, { color: colors.text }]}>{firstName.toUpperCase()}</Text>
        </View>
        <View style={[styles.bellBtn, { backgroundColor: colors.background, borderColor: 'rgba(98,0,238,0.1)' }]}>
          <Ionicons name="person-outline" size={28} color={colors.text} />
        </View>
      </View>
      {filtered.length > 0 && (
        <Text style={[styles.sectionLabel, { color: colors.textSecondary, marginBottom: 10 }]}>CLOSEST TO YOU</Text>
      )}
    </>
  );

  return (
    <SafeAreaView edges={['top']} style={[styles.container, { backgroundColor: colors.background }]}>
      <FlatList
        data={filtered}
        keyExtractor={p => p.id}
        contentInsetAdjustmentBehavior="automatic"
        renderItem={({ item, index }) => (
          <>
            {index === 1 && filtered.length > 1 && (
              <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>OTHER GAMES</Text>
            )}
            <CourtCard
              post={item}
              currentUserId={user?.id}
              featured={index === 0}
              cardIndex={index - 1}
              onJoin={handleJoin}
              onLeave={handleLeave}
              onPress={setSelected}
            />
          </>
        )}
        ListHeaderComponent={listHeader}
        ListFooterComponent={activityFeed}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={refresh} tintColor="#CCFF00" />}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyEmoji}>🏀</Text>
            <Text style={[styles.emptyTitle, { color: colors.text, fontFamily: 'Anton_400Regular' }]}>
              NO COURTS YET
            </Text>
            <Text style={[styles.emptyText, { color: colors.textSecondary, fontFamily: 'PublicSans_400Regular' }]}>
              Be the first to post one in {profile?.city ?? 'your city'}
            </Text>
          </View>
        }
      />

      <CourtDetailModal
        post={selectedUpdated}
        visible={!!selectedUpdated}
        currentUserId={user?.id}
        hasProfile={!!profile}
        onClose={() => setSelected(null)}
        onJoin={handleJoin}
        onLeave={handleLeave}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },

  topBar: { paddingTop: 16, paddingBottom: 24, flexDirection: 'row', alignItems: 'center' },
  bellBtn: {
    width: 64, height: 64, borderRadius: 32,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1,
  },
  greetingHej: { fontFamily: 'Anton_400Regular', fontSize: 36, letterSpacing: 1, marginBottom: -14 },
  greetingName: { fontFamily: 'Anton_400Regular', fontSize: 36, letterSpacing: 1 },

  list: { paddingHorizontal: 24, paddingBottom: 120 },
  sectionLabel: {
    fontFamily: 'PublicSans_700Bold',
    fontSize: 12,
    letterSpacing: 1,
    textTransform: 'uppercase',
    marginBottom: 12,
  },

  empty: { alignItems: 'center', marginTop: 80, paddingHorizontal: 40 },
  emptyEmoji: { fontSize: 52, marginBottom: 16 },
  emptyTitle: { fontSize: 28, marginBottom: 8, textAlign: 'center' },
  emptyText: { fontSize: 15, textAlign: 'center', lineHeight: 22 },

  // Modal
  modalContainer: { flex: 1 },
  handleRow: {
    paddingHorizontal: 24, paddingBottom: 8,
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
  },
  closeBtn: {
    backgroundColor: 'rgba(30,32,35,0.6)',
    borderWidth: 1, borderColor: 'rgba(207,189,255,0.1)',
    borderRadius: 20, width: 36, height: 36,
    alignItems: 'center', justifyContent: 'center',
  },
  shareBtn: {
    backgroundColor: 'rgba(30,32,35,0.6)',
    borderWidth: 1, borderColor: 'rgba(207,189,255,0.1)',
    borderRadius: 20, width: 36, height: 36,
    alignItems: 'center', justifyContent: 'center',
  },

  detailHeader: { paddingHorizontal: 24, paddingTop: 8, paddingBottom: 24 },
  detailCourtName: { fontFamily: 'Anton_400Regular', fontSize: 38, marginBottom: 8 },
  addressRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginBottom: 20 },
  detailAddress: { fontFamily: 'PublicSans_400Regular', fontSize: 13 },

  playerCountRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  avatarStack: { flexDirection: 'row', alignItems: 'center' },
  playerAvatar: {
    width: 34, height: 34, borderRadius: 17,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 2,
  },
  playerAvatarText: { fontFamily: 'Anton_400Regular', fontSize: 12, color: '#1A1A1A' },
  onCourtLabel: { fontFamily: 'PublicSans_700Bold', fontSize: 12, letterSpacing: 0.5 },

  // Info grid
  infoGrid: { marginHorizontal: 24, marginBottom: 32, gap: 10 },
  infoGridRow: { flexDirection: 'row', gap: 10 },
  infoGridCard: {
    flex: 1, backgroundColor: 'rgba(30,32,35,0.6)', borderRadius: 16,
    padding: 18, height: 140, justifyContent: 'space-between',
    borderWidth: 1, borderColor: 'rgba(207,189,255,0.1)',
  },
  infoGridBottom: { gap: 2 },
  infoGridLabel: { fontFamily: 'PublicSans_600SemiBold', fontSize: 10, color: '#9090A0', letterSpacing: 1 },
  infoGridValue: { fontFamily: 'Anton_400Regular', fontSize: 24, color: '#FFFFFF' },

  // Roster
  rosterSection: { paddingHorizontal: 24, marginBottom: 32 },
  rosterHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  rosterTitle: { fontFamily: 'Anton_400Regular', fontSize: 22 },
  rosterMax: { fontFamily: 'PublicSans_700Bold', fontSize: 12, letterSpacing: 1 },
  rosterCard: {
    flexDirection: 'row', alignItems: 'center', gap: 14,
    backgroundColor: 'rgba(30,32,35,0.6)',
    borderRadius: 16, padding: 14, marginBottom: 10,
    borderWidth: 1, borderColor: 'rgba(207,189,255,0.1)',
  },
  rosterAvatar: {
    width: 46, height: 46, borderRadius: 23,
    alignItems: 'center', justifyContent: 'center',
  },
  rosterAvatarText: { fontFamily: 'Anton_400Regular', fontSize: 16, color: '#1A1A1A' },
  rosterName: { fontFamily: 'PublicSans_700Bold', fontSize: 15, color: '#FFFFFF', marginBottom: 2 },
  rosterSub: { fontFamily: 'PublicSans_400Regular', fontSize: 12, color: '#9090A0', letterSpacing: 0.3 },

  // Map
  mapSection: { marginHorizontal: 24, marginBottom: 32, gap: 10 },
  mapTimeRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  mapTimeBadge: {
    paddingVertical: 4,
  },
  mapTimeLabel: { fontFamily: 'PublicSans_600SemiBold', fontSize: 12, color: '#CFBDFF', letterSpacing: 1 },
  mapTimeValue: { fontFamily: 'Anton_400Regular', fontSize: 32, color: '#FFFFFF' },
  mapTimeDivider: { width: 20, height: 1, backgroundColor: 'rgba(207,189,255,0.3)' },
  mapPlaceholder: { height: 180, borderRadius: 16, overflow: 'hidden' },
  mapAddressCard: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    paddingVertical: 4,
  },
  mapAddressIcon: {
    width: 36, height: 36, borderRadius: 10,
    backgroundColor: 'rgba(207,189,255,0.1)',
    alignItems: 'center', justifyContent: 'center',
  },
  mapAddressName: { fontFamily: 'PublicSans_700Bold', fontSize: 14, color: '#FFFFFF', marginBottom: 2 },
  mapAddressText: { fontFamily: 'PublicSans_400Regular', fontSize: 12, color: '#CFBDFF' },

  // Sticky button
  stickyBtn: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    paddingHorizontal: 24, paddingTop: 16, borderTopWidth: 1,
  },
  joinBtn: {
    backgroundColor: '#CCFF00', borderRadius: 50,
    paddingVertical: 18, alignItems: 'center',
    flexDirection: 'row', justifyContent: 'center',
  },
  leaveBtn: { backgroundColor: '#6B7280' },
  fullBtn: { backgroundColor: '#D1D5DB' },
  joinBtnText: { fontFamily: 'Anton_400Regular', fontSize: 18, color: '#1A1A1A', letterSpacing: 1 },

  // Activity feed
  activityCard: {
    backgroundColor: 'rgba(232,221,255,0.3)',
    borderRadius: 28, borderWidth: 1,
    borderColor: 'rgba(98,0,238,0.1)',
    overflow: 'hidden',
  },
  activityRow: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 20 },
  activityRowBorder: { borderBottomWidth: 1 },
  activityAvatar: {
    width: 40, height: 40, borderRadius: 20,
    alignItems: 'center', justifyContent: 'center',
  },
  activityAvatarText: { fontFamily: 'Anton_400Regular', fontSize: 14, color: '#1A1A1A' },
  activityText: { fontSize: 14, marginBottom: 2 },
  activityTime: { fontFamily: 'PublicSans_400Regular', fontSize: 12 },
});
