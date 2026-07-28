import React, { useState } from 'react';
import {
  View, Text, ScrollView, StyleSheet, useColorScheme,
  TextInput, TouchableOpacity, Alert, Platform, KeyboardAvoidingView,
} from 'react-native';
import { Colors } from '@/constants/theme';
import { useUser } from '@/hooks/use-user';
import { createPost } from '@/store/courts';
import { CourtType } from '@/types/court';

const PLAYER_OPTIONS = [4, 6, 8, 10, 12, 14, 16];

export default function PostCourtScreen() {
  const scheme = useColorScheme() ?? 'light';
  const colors = Colors[scheme === 'dark' ? 'dark' : 'light'];
  const { user } = useUser();

  const [courtName, setCourtName] = useState('');
  const [address, setAddress] = useState('');
  const [courtType, setCourtType] = useState<CourtType>('outdoor');
  const [playersNeeded, setPlayersNeeded] = useState(10);
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);

  function reset() {
    setCourtName(''); setAddress(''); setCourtType('outdoor');
    setPlayersNeeded(10); setDate(''); setTime(''); setDescription('');
  }

  async function handleSubmit() {
    if (!courtName.trim()) return Alert.alert('Missing info', 'Please enter the court name.');
    if (!address.trim()) return Alert.alert('Missing info', 'Please enter the address.');
    if (!date.trim() || !time.trim()) return Alert.alert('Missing info', 'Please enter the date and time.');

    const [day, month, year] = date.split('/');
    const [hours, minutes] = time.split(':');
    const gameTime = new Date(+year, +month - 1, +day, +hours, +minutes);
    if (isNaN(gameTime.getTime())) return Alert.alert('Invalid date', 'Use DD/MM/YYYY and HH:MM format.');
    if (gameTime < new Date()) return Alert.alert('Invalid date', 'Game time must be in the future.');

    if (!user) return;
    setSubmitting(true);
    try {
      await createPost({
        creatorId: user.id,
        creatorName: user.name,
        courtName: courtName.trim(),
        address: address.trim(),
        courtType,
        playersNeeded,
        gameTime: gameTime.toISOString(),
        description: description.trim(),
      });
      Alert.alert('Court posted! 🏀', 'Your open court is now live.', [{ text: 'OK', onPress: reset }]);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView style={[styles.container, { backgroundColor: colors.background }]} keyboardShouldPersistTaps="handled">
        <View style={styles.topBar}>
          <Text style={[styles.title, { color: colors.accent, fontFamily: 'Anton_400Regular' }]}>POST A COURT</Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary, fontFamily: 'PublicSans_400Regular' }]}>
            Open it up for others to join
          </Text>
        </View>

        <View style={styles.form}>
          <View style={styles.section}>
            <Text style={[styles.label, { color: colors.text, fontFamily: 'PublicSans_700Bold' }]}>Court name</Text>
            <TextInput
              style={[styles.input, { backgroundColor: colors.backgroundElement, color: colors.text, fontFamily: 'PublicSans_400Regular' }]}
              placeholder="e.g. Zinkensdamm IP"
              placeholderTextColor={colors.textSecondary}
              value={courtName}
              onChangeText={setCourtName}
              selectionColor={colors.accent}
            />
          </View>

          <View style={styles.section}>
            <Text style={[styles.label, { color: colors.text, fontFamily: 'PublicSans_700Bold' }]}>Address</Text>
            <TextInput
              style={[styles.input, { backgroundColor: colors.backgroundElement, color: colors.text, fontFamily: 'PublicSans_400Regular' }]}
              placeholder="Street address or area, City"
              placeholderTextColor={colors.textSecondary}
              value={address}
              onChangeText={setAddress}
              selectionColor={colors.accent}
            />
          </View>

          <View style={styles.section}>
            <Text style={[styles.label, { color: colors.text, fontFamily: 'PublicSans_700Bold' }]}>Court type</Text>
            <View style={styles.typeRow}>
              {(['outdoor', 'indoor'] as CourtType[]).map(type => (
                <TouchableOpacity
                  key={type}
                  style={[
                    styles.typeBtn,
                    { backgroundColor: courtType === type ? colors.accent : colors.backgroundElement },
                    { flex: 1 },
                  ]}
                  onPress={() => setCourtType(type)}
                >
                  <Text style={[styles.typeBtnText, { color: courtType === type ? '#1A1A1A' : colors.textSecondary, fontFamily: 'PublicSans_600SemiBold' }]}>
                    {type === 'outdoor' ? '☀️ Outdoor' : '🏠 Indoor'}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={styles.section}>
            <Text style={[styles.label, { color: colors.text, fontFamily: 'PublicSans_700Bold' }]}>Players needed</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.playerScroll}>
              {PLAYER_OPTIONS.map(n => (
                <TouchableOpacity
                  key={n}
                  style={[styles.playerBtn, { backgroundColor: playersNeeded === n ? colors.accent : colors.backgroundElement }]}
                  onPress={() => setPlayersNeeded(n)}
                >
                  <Text style={[styles.playerBtnText, { color: playersNeeded === n ? '#1A1A1A' : colors.textSecondary, fontFamily: 'PublicSans_700Bold' }]}>{n}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          <View style={styles.row}>
            <View style={[styles.section, { flex: 1, marginRight: 8 }]}>
              <Text style={[styles.label, { color: colors.text, fontFamily: 'PublicSans_700Bold' }]}>Date</Text>
              <TextInput
                style={[styles.input, { backgroundColor: colors.backgroundElement, color: colors.text, fontFamily: 'PublicSans_400Regular' }]}
                placeholder="DD/MM/YYYY"
                placeholderTextColor={colors.textSecondary}
                value={date}
                onChangeText={setDate}
                keyboardType="numbers-and-punctuation"
                selectionColor={colors.accent}
              />
            </View>
            <View style={[styles.section, { flex: 1 }]}>
              <Text style={[styles.label, { color: colors.text, fontFamily: 'PublicSans_700Bold' }]}>Time</Text>
              <TextInput
                style={[styles.input, { backgroundColor: colors.backgroundElement, color: colors.text, fontFamily: 'PublicSans_400Regular' }]}
                placeholder="HH:MM"
                placeholderTextColor={colors.textSecondary}
                value={time}
                onChangeText={setTime}
                keyboardType="numbers-and-punctuation"
                selectionColor={colors.accent}
              />
            </View>
          </View>

          <View style={styles.section}>
            <Text style={[styles.label, { color: colors.text, fontFamily: 'PublicSans_700Bold' }]}>
              Description <Text style={{ color: colors.textSecondary, fontFamily: 'PublicSans_400Regular' }}>(optional)</Text>
            </Text>
            <TextInput
              style={[styles.input, styles.textArea, { backgroundColor: colors.backgroundElement, color: colors.text, fontFamily: 'PublicSans_400Regular' }]}
              placeholder="Any details? Skill level, format, what to bring..."
              placeholderTextColor={colors.textSecondary}
              value={description}
              onChangeText={setDescription}
              multiline
              numberOfLines={3}
              selectionColor={colors.accent}
            />
          </View>

          <TouchableOpacity
            style={[styles.submitBtn, submitting && { opacity: 0.6 }]}
            onPress={handleSubmit}
            disabled={submitting}
          >
            <Text style={[styles.submitBtnText, { fontFamily: 'PublicSans_700Bold' }]}>
              {submitting ? 'Posting...' : '🏀 Post Open Court'}
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  topBar: { paddingHorizontal: 20, paddingTop: 60, paddingBottom: 20 },
  title: { fontSize: 36, letterSpacing: 2 },
  subtitle: { fontSize: 14, marginTop: 4 },
  form: { paddingHorizontal: 20, paddingBottom: 100 },
  section: { marginBottom: 20 },
  label: { fontSize: 14, marginBottom: 8 },
  input: { borderRadius: 12, paddingHorizontal: 14, paddingVertical: 13, fontSize: 15 },
  textArea: { minHeight: 90, textAlignVertical: 'top', paddingTop: 13 },
  row: { flexDirection: 'row' },
  typeRow: { flexDirection: 'row', gap: 10 },
  typeBtn: { borderRadius: 12, paddingVertical: 13, alignItems: 'center' },
  typeBtnText: { fontSize: 15 },
  playerScroll: { flexDirection: 'row' },
  playerBtn: { width: 52, height: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center', marginRight: 10 },
  playerBtnText: { fontSize: 16 },
  submitBtn: { backgroundColor: '#CCFF00', borderRadius: 14, paddingVertical: 16, alignItems: 'center', marginTop: 8 },
  submitBtnText: { color: '#1A1A1A', fontSize: 16 },
});
