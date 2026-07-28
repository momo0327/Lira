import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, useColorScheme, TextInput,
  TouchableOpacity, Alert, ScrollView, ActivityIndicator, Image,
} from 'react-native';
import { Colors } from '@/constants/theme';
import { useAuth } from '@/context/auth';
import { supabase } from '@/lib/supabase';
import { Position, SkillLevel } from '@/types/profile';

const POSITIONS: Position[] = ['PG', 'SG', 'SF', 'PF', 'C'];
const SKILLS: SkillLevel[] = ['Beginner', 'Intermediate', 'Advanced'];

function avatarColor(name: string): string {
  const palette = ['#CCFF00', '#6200EE', '#06B6D4', '#EC4899', '#10B981', '#F59E0B', '#3B82F6'];
  return palette[name.charCodeAt(0) % palette.length];
}

export default function ProfileScreen() {
  const scheme = useColorScheme() ?? 'light';
  const colors = Colors[scheme === 'dark' ? 'dark' : 'light'];
  const { profile, user, signOut, refreshProfile } = useAuth();

  const [name, setName] = useState('');
  const [position, setPosition] = useState<Position | null>(null);
  const [skill, setSkill] = useState<SkillLevel | null>(null);
  const [city, setCity] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (profile) {
      setName(profile.name ?? '');
      setPosition(profile.position);
      setSkill(profile.skill_level);
      setCity(profile.city ?? '');
    }
  }, [profile]);

  async function handleSave() {
    if (!name.trim()) return Alert.alert('Name required', 'Please enter your name.');
    setSaving(true);
    try {
      const { error } = await supabase.from('profiles').upsert({
        id: user!.id,
        name: name.trim(),
        position,
        skill_level: skill,
        city: city.trim(),
      });
      if (error) throw error;
      await refreshProfile();
      Alert.alert('Saved!', 'Your profile has been updated.');
    } catch (err: any) {
      Alert.alert('Error', err.message);
    } finally {
      setSaving(false);
    }
  }

  function handleSignOut() {
    Alert.alert('Sign out', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Sign out', style: 'destructive', onPress: signOut },
    ]);
  }

  const displayName = profile?.name ?? user?.email ?? '?';
  const avatarUri = profile?.avatar_url ?? user?.user_metadata?.avatar_url;

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]} keyboardShouldPersistTaps="handled">
      <View style={styles.topBar}>
        <Text style={[styles.title, { color: colors.accent, fontFamily: 'Anton_400Regular' }]}>PROFILE</Text>
        <TouchableOpacity onPress={handleSignOut}>
          <Text style={[styles.signOutText, { fontFamily: 'PublicSans_600SemiBold' }]}>Sign out</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.avatarSection}>
        {avatarUri ? (
          <Image source={{ uri: avatarUri }} style={styles.avatar} />
        ) : (
          <View style={[styles.avatar, { backgroundColor: displayName ? avatarColor(displayName) : '#CCFF00' }]}>
            <Text style={styles.avatarInitial}>{displayName[0]?.toUpperCase() ?? '?'}</Text>
          </View>
        )}
        <Text style={[styles.userName, { color: colors.text, fontFamily: 'Anton_400Regular' }]}>{displayName.toUpperCase()}</Text>
        {profile?.city && (
          <Text style={[styles.userCity, { color: colors.textSecondary, fontFamily: 'PublicSans_400Regular' }]}>
            📍 {profile.city}
          </Text>
        )}
        <View style={styles.badgeRow}>
          {profile?.position && (
            <View style={[styles.badge, { backgroundColor: colors.secondary }]}>
              <Text style={[styles.badgeText, { fontFamily: 'PublicSans_700Bold' }]}>{profile.position}</Text>
            </View>
          )}
          {profile?.skill_level && (
            <View style={[styles.badge, { backgroundColor: skillColor(profile.skill_level) }]}>
              <Text style={[styles.badgeText, { fontFamily: 'PublicSans_700Bold' }]}>{profile.skill_level}</Text>
            </View>
          )}
        </View>
      </View>

      <View style={styles.form}>
        <Text style={[styles.sectionLabel, { color: colors.textSecondary, fontFamily: 'PublicSans_600SemiBold' }]}>Display name</Text>
        <TextInput
          style={[styles.input, { backgroundColor: colors.backgroundElement, color: colors.text, fontFamily: 'PublicSans_400Regular' }]}
          value={name}
          onChangeText={setName}
          placeholder="Your name"
          placeholderTextColor={colors.textSecondary}
          selectionColor={colors.accent}
        />

        <Text style={[styles.sectionLabel, { color: colors.textSecondary, fontFamily: 'PublicSans_600SemiBold' }]}>Position</Text>
        <View style={styles.chipRow}>
          {POSITIONS.map(p => (
            <TouchableOpacity
              key={p}
              style={[styles.chip, { backgroundColor: position === p ? colors.accent : colors.backgroundElement }]}
              onPress={() => setPosition(p)}
            >
              <Text style={[styles.chipText, { color: position === p ? '#1A1A1A' : colors.textSecondary, fontFamily: 'PublicSans_600SemiBold' }]}>{p}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={[styles.sectionLabel, { color: colors.textSecondary, fontFamily: 'PublicSans_600SemiBold' }]}>Skill level</Text>
        <View style={styles.chipRow}>
          {SKILLS.map(s => (
            <TouchableOpacity
              key={s}
              style={[styles.chip, { backgroundColor: skill === s ? colors.accent : colors.backgroundElement }]}
              onPress={() => setSkill(s)}
            >
              <Text style={[styles.chipText, { color: skill === s ? '#1A1A1A' : colors.textSecondary, fontFamily: 'PublicSans_600SemiBold' }]}>{s}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={[styles.sectionLabel, { color: colors.textSecondary, fontFamily: 'PublicSans_600SemiBold' }]}>City</Text>
        <TextInput
          style={[styles.input, { backgroundColor: colors.backgroundElement, color: colors.text, fontFamily: 'PublicSans_400Regular' }]}
          value={city}
          onChangeText={setCity}
          placeholder="Your city"
          placeholderTextColor={colors.textSecondary}
          selectionColor={colors.accent}
        />

        <TouchableOpacity style={[styles.saveBtn, saving && { opacity: 0.6 }]} onPress={handleSave} disabled={saving}>
          {saving ? <ActivityIndicator color="#1A1A1A" /> : <Text style={[styles.saveBtnText, { fontFamily: 'PublicSans_700Bold' }]}>Save Changes</Text>}
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

function skillColor(skill: SkillLevel): string {
  return skill === 'Beginner' ? '#16A34A' : skill === 'Intermediate' ? '#D97706' : '#DC2626';
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  topBar: { paddingHorizontal: 20, paddingTop: 60, paddingBottom: 8, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  title: { fontSize: 36, letterSpacing: 2 },
  signOutText: { color: '#EF4444', fontSize: 15 },
  avatarSection: { alignItems: 'center', paddingVertical: 24, gap: 8 },
  avatar: { width: 96, height: 96, borderRadius: 48, alignItems: 'center', justifyContent: 'center' },
  avatarInitial: { color: '#1A1A1A', fontSize: 38, fontFamily: 'Anton_400Regular' },
  userName: { fontSize: 26, letterSpacing: 2 },
  userCity: { fontSize: 14 },
  badgeRow: { flexDirection: 'row', gap: 8, marginTop: 4 },
  badge: { borderRadius: 20, paddingHorizontal: 12, paddingVertical: 4 },
  badgeText: { color: '#fff', fontSize: 13 },
  form: { paddingHorizontal: 20, paddingBottom: 80, gap: 8 },
  sectionLabel: { fontSize: 12, textTransform: 'uppercase', letterSpacing: 0.5, marginTop: 12 },
  input: { borderRadius: 12, paddingHorizontal: 14, paddingVertical: 14, fontSize: 16 },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { borderRadius: 20, paddingHorizontal: 16, paddingVertical: 8 },
  chipText: { fontSize: 14 },
  saveBtn: { backgroundColor: '#CCFF00', borderRadius: 14, paddingVertical: 16, alignItems: 'center', marginTop: 16 },
  saveBtnText: { color: '#1A1A1A', fontSize: 16 },
});
