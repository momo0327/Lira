import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, useColorScheme } from 'react-native';
import { format } from 'date-fns';
import { CourtPost } from '@/types/court';
import { Colors } from '@/constants/theme';

const CARD_PALETTES = [
  { bg: '#1E1E2E', text: '#C8B8FF' },
  { bg: '#4A0E0E', text: '#FFB4AB' },
  { bg: '#380F71', text: '#CFBDFF' },
  { bg: '#003366', text: '#89CFF0' },
];

interface Props {
  post: CourtPost;
  currentUserId?: string;
  featured?: boolean;
  cardIndex?: number;
  onJoin?: (post: CourtPost) => void;
  onLeave?: (post: CourtPost) => void;
  onPress?: (post: CourtPost) => void;
}

function avatarColor(name: string): string {
  const palette = ['#CCFF00', '#6200EE', '#06B6D4', '#EC4899', '#10B981', '#F59E0B', '#3B82F6'];
  return palette[name.charCodeAt(0) % palette.length];
}

export default function CourtCard({ post, currentUserId, featured = false, cardIndex = 0, onJoin, onLeave, onPress }: Props) {
  const scheme = useColorScheme() ?? 'light';
  const colors = Colors[scheme === 'dark' ? 'dark' : 'light'];

  const hasJoined = !!currentUserId && post.players.some(p => p.id === currentUserId);
  const spotsLeft = post.playersNeeded - post.players.length;
  const isFull = spotsLeft <= 0;
  const isCreator = currentUserId === post.creatorId;

  const gameDate = new Date(post.gameTime);
  const isToday = gameDate.toDateString() === new Date().toDateString();
  const timeLabel = format(gameDate, 'HH:mm');
  const dateLabel = isToday ? `Today · ${timeLabel}` : `${format(gameDate, 'EEE d MMM')} · ${timeLabel}`;

  function handleAction() {
    if (hasJoined) onLeave?.(post);
    else if (!isFull) onJoin?.(post);
  }

  if (featured) {
    return (
      <TouchableOpacity style={styles.featured} onPress={() => onPress?.(post)} activeOpacity={0.9}>
        {/* Court name */}
        <Text style={styles.featuredCourtName} numberOfLines={2}>
          {post.courtName.toUpperCase()}
        </Text>

        {/* Time */}
        <Text style={styles.featuredAddress}>{timeLabel}</Text>

        {/* Players row */}
        <View style={styles.featuredMiddle}>
          <View style={styles.avatarStack}>
            {post.players.slice(0, 4).map((p, i) => (
              <View key={p.id} style={[styles.featuredAvatar, { marginLeft: i === 0 ? 0 : -10, backgroundColor: avatarColor(p.name) }]}>
                <Text style={styles.featuredAvatarText}>{p.name[0].toUpperCase()}</Text>
              </View>
            ))}
            {post.players.length > 4 && (
              <View style={[styles.featuredAvatar, { marginLeft: -10, backgroundColor: '#FFFFFF22' }]}>
                <Text style={[styles.featuredAvatarText, { color: '#fff' }]}>+{post.players.length - 4}</Text>
              </View>
            )}
          </View>

          <View style={styles.featuredCount}>
            <Text style={styles.featuredCountNum}>{post.players.length}/{post.playersNeeded}</Text>
            <Text style={styles.featuredCountLabel}>
              {isFull ? 'Full' : `${spotsLeft} spots left`}
            </Text>
          </View>
        </View>

        {/* Join button */}
        {!isCreator ? (
          <TouchableOpacity
            style={[styles.featuredJoinBtn, hasJoined && styles.featuredLeaveBtn, isFull && !hasJoined && styles.featuredFullBtn]}
            onPress={handleAction}
            disabled={isFull && !hasJoined}
          >
            <Text style={[styles.featuredJoinText, (hasJoined || isFull) && { color: '#fff' }]}>
              {hasJoined ? '🚪 LEAVE GAME' : isFull ? 'COURT FULL' : 'JOIN GAME'}
            </Text>
          </TouchableOpacity>
        ) : (
          <View style={styles.featuredCreatorBadge}>
            <Text style={styles.featuredCreatorText}>YOUR GAME</Text>
          </View>
        )}
      </TouchableOpacity>
    );
  }

  // Compact list card
  const palette = CARD_PALETTES[cardIndex % CARD_PALETTES.length];
  const actionLabel = isCreator ? 'YOURS' : hasJoined ? 'LEAVE' : isFull ? 'FULL' : 'RESERVE';
  const actionColor = isFull && !hasJoined ? '#EF4444' : '#CCFF00';

  return (
    <TouchableOpacity
      style={[styles.compact, { backgroundColor: palette.bg }]}
      onPress={() => onPress?.(post)}
      activeOpacity={0.85}
    >
      <View style={styles.compactMid}>
        <Text style={[styles.compactName, { color: palette.text }]} numberOfLines={1}>
          {post.courtName.toUpperCase()}
        </Text>
        <Text style={styles.compactSub}>
          {isToday ? `Starts ${timeLabel}` : format(gameDate, 'EEE d MMM')}
        </Text>
      </View>

      <View style={styles.compactRight}>
        <Text style={[styles.compactCount, { color: palette.text }]}>
          {post.players.length}/{post.playersNeeded}
        </Text>
        <TouchableOpacity onPress={handleAction} disabled={(isFull && !hasJoined) || isCreator}>
          <Text style={[styles.compactAction, { color: actionColor }]}>{actionLabel}</Text>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  // ── Featured card ──────────────────────────────────────────
  featured: {
    backgroundColor: '#003366',
    borderRadius: 20,
    padding: 16,
    marginBottom: 24,
  },
  featuredCourtName: {
    fontFamily: 'Anton_400Regular',
    fontSize: 36,
    color: '#89CFF0',
    marginBottom: 4,
  },
  featuredAddress: {
    fontFamily: 'PublicSans_600SemiBold',
    fontSize: 13,
    color: '#89CFF0',
    marginBottom: 14,
  },
  featuredMiddle: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  avatarStack: { flexDirection: 'row', alignItems: 'center' },
  featuredAvatar: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#003366',
  },
  featuredAvatarText: {
    fontFamily: 'Anton_400Regular',
    fontSize: 11,
    color: '#1A1A1A',
  },
  featuredCount: { alignItems: 'flex-end' },
  featuredCountNum: {
    fontFamily: 'Anton_400Regular',
    fontSize: 26,
    color: '#CCFF00',
  },
  featuredCountLabel: {
    fontFamily: 'PublicSans_400Regular',
    fontSize: 11,
    color: '#9090A0',
  },
  featuredJoinBtn: {
    backgroundColor: '#89CFF0',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
  },
  featuredLeaveBtn: { backgroundColor: '#6B7280' },
  featuredFullBtn: { backgroundColor: '#1a3a5c' },
  featuredJoinText: {
    fontFamily: 'PublicSans_700Bold',
    fontSize: 15,
    color: '#003366',
    letterSpacing: 1,
  },
  featuredCreatorBadge: {
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
    backgroundColor: '#89CFF0',
  },
  featuredCreatorText: {
    fontFamily: 'PublicSans_700Bold',
    fontSize: 15,
    color: '#003366',
    letterSpacing: 1,
  },

  // ── Compact list card ──────────────────────────────────────
  compact: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 18,
    padding: 18,
    marginBottom: 12,
    gap: 14,
  },
  compactMid: { flex: 1 },
  compactName: {
    fontFamily: 'Anton_400Regular',
    fontSize: 20,
    letterSpacing: 0.3,
    marginBottom: 4,
  },
  compactSub: {
    fontFamily: 'PublicSans_400Regular',
    fontSize: 13,
    color: '#9090A0',
  },
  compactRight: { alignItems: 'flex-end', gap: 6 },
  compactCount: {
    fontFamily: 'PublicSans_700Bold',
    fontSize: 15,
  },
  compactAction: {
    fontFamily: 'PublicSans_700Bold',
    fontSize: 12,
    letterSpacing: 0.5,
  },
});
