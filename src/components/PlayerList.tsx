import React from 'react';
import { View, Text, StyleSheet, useColorScheme } from 'react-native';
import { Player } from '@/types/court';
import { Colors } from '@/constants/theme';

function avatarColor(name: string): string {
  const palette = ['#CCFF00', '#6200EE', '#06B6D4', '#EC4899', '#10B981', '#F59E0B', '#3B82F6'];
  return palette[name.charCodeAt(0) % palette.length];
}

export default function PlayerList({ players, creatorId }: { players: Player[]; creatorId: string }) {
  const scheme = useColorScheme() ?? 'light';
  const colors = Colors[scheme === 'dark' ? 'dark' : 'light'];

  return (
    <View>
      {players.map(player => (
        <View key={player.id} style={[styles.row, { backgroundColor: colors.backgroundElement }]}>
          <View style={[styles.avatar, { backgroundColor: avatarColor(player.name) }]}>
            <Text style={[styles.avatarText, { fontFamily: 'Anton_400Regular' }]}>{player.name[0].toUpperCase()}</Text>
          </View>
          <View style={styles.info}>
            <Text style={[styles.name, { color: colors.text, fontFamily: 'PublicSans_600SemiBold' }]}>{player.name}</Text>
            {player.id === creatorId && (
              <Text style={[styles.host, { fontFamily: 'PublicSans_600SemiBold' }]}>Host</Text>
            )}
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 12,
    marginBottom: 8,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  avatarText: { color: '#1A1A1A', fontSize: 16 },
  info: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8 },
  name: { fontSize: 15 },
  host: {
    fontSize: 11,
    color: '#fff',
    backgroundColor: '#6200EE',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
});
