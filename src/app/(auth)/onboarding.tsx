import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  TextInput, ScrollView, KeyboardAvoidingView, Platform, Alert, ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '@/context/auth';
import { supabase } from '@/lib/supabase';
import { Position, SkillLevel } from '@/types/profile';

const POSITIONS: { value: Position; label: string; desc: string }[] = [
  { value: 'PG', label: 'PG', desc: 'Point Guard' },
  { value: 'SG', label: 'SG', desc: 'Shooting Guard' },
  { value: 'SF', label: 'SF', desc: 'Small Forward' },
  { value: 'PF', label: 'PF', desc: 'Power Forward' },
  { value: 'C', label: 'C', desc: 'Center' },
];

const SKILLS: { value: SkillLevel; emoji: string; desc: string }[] = [
  { value: 'Beginner', emoji: '🌱', desc: 'Just getting started' },
  { value: 'Intermediate', emoji: '🔥', desc: 'Hold my own on the court' },
  { value: 'Advanced', emoji: '⚡', desc: 'Competitive level' },
];

const CITIES = ['Stockholm', 'Göteborg', 'Malmö', 'Uppsala', 'Västerås', 'Örebro', 'Linköping', 'Helsingborg', 'Jönköping', 'Norrköping'];

export default function OnboardingScreen() {
  const router = useRouter();
  const { user, refreshProfile } = useAuth();

  const [step, setStep] = useState(0);
  const [name, setName] = useState('');
  const [position, setPosition] = useState<Position | null>(null);
  const [skill, setSkill] = useState<SkillLevel | null>(null);
  const [city, setCity] = useState('');
  const [saving, setSaving] = useState(false);

  const STEPS = 4;

  async function handleFinish() {
    if (!name.trim()) { Alert.alert('Name required', 'Please enter your name.'); return; }
    if (!position) { Alert.alert('Position required', 'Please select your position.'); return; }
    if (!skill) { Alert.alert('Skill level required', 'Please select your skill level.'); return; }
    if (!city.trim()) { Alert.alert('City required', 'Please enter your city.'); return; }

    setSaving(true);
    try {
      const { error } = await supabase.from('profiles').upsert({
        id: user!.id,
        name: name.trim(),
        position,
        skill_level: skill,
        city: city.trim(),
        avatar_url: user!.user_metadata?.avatar_url ?? null,
      });
      if (error) throw error;
      await refreshProfile();
      router.replace('/(app)/' as any);
    } catch (err: any) {
      Alert.alert('Error', err.message ?? 'Could not save profile.');
    } finally {
      setSaving(false);
    }
  }

  function canAdvance() {
    if (step === 0) return name.trim().length > 0;
    if (step === 1) return !!position;
    if (step === 2) return !!skill;
    if (step === 3) return city.trim().length > 0;
    return true;
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={styles.container}>
        <View style={styles.progressContainer}>
          <View style={styles.progressTrack}>
            <View style={[styles.progressFill, { width: `${((step + 1) / STEPS) * 100}%` }]} />
          </View>
          <Text style={styles.progressText}>{step + 1}/{STEPS}</Text>
        </View>

        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          {step === 0 && (
            <View style={styles.step}>
              <Text style={styles.stepEmoji}>👤</Text>
              <Text style={styles.stepTitle}>WHAT'S YOUR{'\n'}NAME?</Text>
              <Text style={styles.stepSubtitle}>This is how other players will see you on the court.</Text>
              <TextInput
                style={styles.input}
                placeholder="Your name"
                placeholderTextColor="#6B6B80"
                value={name}
                onChangeText={setName}
                autoFocus
                returnKeyType="next"
                onSubmitEditing={() => canAdvance() && setStep(1)}
                selectionColor="#CCFF00"
              />
            </View>
          )}

          {step === 1 && (
            <View style={styles.step}>
              <Text style={styles.stepEmoji}>🏀</Text>
              <Text style={styles.stepTitle}>YOUR{'\n'}POSITION?</Text>
              <Text style={styles.stepSubtitle}>Pick the position you play most.</Text>
              <View style={styles.positionGrid}>
                {POSITIONS.map(p => (
                  <TouchableOpacity
                    key={p.value}
                    style={[styles.positionBtn, position === p.value && styles.positionBtnActive]}
                    onPress={() => setPosition(p.value)}
                  >
                    <Text style={[styles.positionLabel, position === p.value && styles.positionLabelActive]}>
                      {p.label}
                    </Text>
                    <Text style={[styles.positionDesc, position === p.value && styles.positionDescActive]}>
                      {p.desc}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          )}

          {step === 2 && (
            <View style={styles.step}>
              <Text style={styles.stepEmoji}>⚡</Text>
              <Text style={styles.stepTitle}>SKILL{'\n'}LEVEL?</Text>
              <Text style={styles.stepSubtitle}>Be honest — it helps everyone find the right game.</Text>
              <View style={styles.skillList}>
                {SKILLS.map(s => (
                  <TouchableOpacity
                    key={s.value}
                    style={[styles.skillBtn, skill === s.value && styles.skillBtnActive]}
                    onPress={() => setSkill(s.value)}
                  >
                    <Text style={styles.skillEmoji}>{s.emoji}</Text>
                    <View style={styles.skillInfo}>
                      <Text style={[styles.skillLabel, skill === s.value && styles.skillLabelActive]}>{s.value}</Text>
                      <Text style={[styles.skillDesc, skill === s.value && styles.skillDescActive]}>{s.desc}</Text>
                    </View>
                    {skill === s.value && <Text style={styles.check}>✓</Text>}
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          )}

          {step === 3 && (
            <View style={styles.step}>
              <Text style={styles.stepEmoji}>📍</Text>
              <Text style={styles.stepTitle}>YOUR{'\n'}CITY?</Text>
              <Text style={styles.stepSubtitle}>So we can show you nearby courts.</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g. Stockholm"
                placeholderTextColor="#6B6B80"
                value={city}
                onChangeText={setCity}
                autoFocus
                selectionColor="#CCFF00"
              />
              <Text style={styles.orLabel}>Quick select</Text>
              <View style={styles.cityGrid}>
                {CITIES.map(c => (
                  <TouchableOpacity
                    key={c}
                    style={[styles.cityChip, city === c && styles.cityChipActive]}
                    onPress={() => setCity(c)}
                  >
                    <Text style={[styles.cityChipText, city === c && styles.cityChipTextActive]}>{c}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          )}
        </ScrollView>

        <View style={styles.footer}>
          {step > 0 && (
            <TouchableOpacity style={styles.backBtn} onPress={() => setStep(s => s - 1)}>
              <Text style={styles.backBtnText}>Back</Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity
            style={[styles.nextBtn, !canAdvance() && { opacity: 0.4 }, step === 0 && { flex: 1 }]}
            onPress={() => step < STEPS - 1 ? setStep(s => s + 1) : handleFinish()}
            disabled={!canAdvance() || saving}
          >
            {saving ? (
              <ActivityIndicator color="#1A1A1A" />
            ) : (
              <Text style={styles.nextBtnText}>{step < STEPS - 1 ? 'NEXT' : "LET'S BALL 🏀"}</Text>
            )}
          </TouchableOpacity>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#1A1A1A', paddingTop: 60 },
  progressContainer: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 24, gap: 12, marginBottom: 8 },
  progressTrack: { flex: 1, height: 3, borderRadius: 2, overflow: 'hidden', backgroundColor: '#2A2A2A' },
  progressFill: { height: '100%', backgroundColor: '#CCFF00', borderRadius: 2 },
  progressText: { fontFamily: 'PublicSans_600SemiBold', fontSize: 13, color: '#9090A0', width: 30 },
  content: { paddingHorizontal: 24, paddingBottom: 20 },
  step: { paddingTop: 24, gap: 8 },
  stepEmoji: { fontSize: 52, marginBottom: 8 },
  stepTitle: {
    fontFamily: 'Anton_400Regular',
    fontSize: 42,
    color: '#CCFF00',
    marginBottom: 4,
    lineHeight: 46,
  },
  stepSubtitle: { fontFamily: 'PublicSans_400Regular', fontSize: 15, lineHeight: 22, marginBottom: 24, color: '#9090A0' },
  input: {
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 16,
    fontSize: 17,
    fontFamily: 'PublicSans_500Medium',
    marginBottom: 8,
    backgroundColor: '#2A2A2A',
    color: '#F4F4F9',
    borderWidth: 1,
    borderColor: '#333',
  },
  positionGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  positionBtn: {
    width: '47%', borderRadius: 14, padding: 16, alignItems: 'center', gap: 4,
    backgroundColor: '#2A2A2A', borderWidth: 1, borderColor: '#333',
  },
  positionBtnActive: { backgroundColor: '#CCFF00', borderColor: '#CCFF00' },
  positionLabel: { fontSize: 22, fontFamily: 'Anton_400Regular', color: '#F4F4F9' },
  positionLabelActive: { color: '#1A1A1A' },
  positionDesc: { fontSize: 12, fontFamily: 'PublicSans_400Regular', color: '#9090A0' },
  positionDescActive: { color: 'rgba(26,26,26,0.7)' },
  skillList: { gap: 12 },
  skillBtn: {
    flexDirection: 'row', alignItems: 'center', borderRadius: 16,
    padding: 16, gap: 14, backgroundColor: '#2A2A2A', borderWidth: 1, borderColor: '#333',
  },
  skillBtnActive: { backgroundColor: '#CCFF00', borderColor: '#CCFF00' },
  skillEmoji: { fontSize: 28 },
  skillInfo: { flex: 1 },
  skillLabel: { fontSize: 17, fontFamily: 'PublicSans_700Bold', color: '#F4F4F9' },
  skillLabelActive: { color: '#1A1A1A' },
  skillDesc: { fontSize: 13, marginTop: 2, fontFamily: 'PublicSans_400Regular', color: '#9090A0' },
  skillDescActive: { color: 'rgba(26,26,26,0.7)' },
  check: { fontSize: 20, color: '#1A1A1A', fontFamily: 'PublicSans_700Bold' },
  orLabel: { fontFamily: 'PublicSans_600SemiBold', fontSize: 13, color: '#9090A0', marginTop: 16, marginBottom: 10 },
  cityGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  cityChip: { borderRadius: 20, paddingHorizontal: 14, paddingVertical: 8, backgroundColor: '#2A2A2A', borderWidth: 1, borderColor: '#333' },
  cityChipActive: { backgroundColor: '#CCFF00', borderColor: '#CCFF00' },
  cityChipText: { fontSize: 14, fontFamily: 'PublicSans_600SemiBold', color: '#9090A0' },
  cityChipTextActive: { color: '#1A1A1A' },
  footer: { flexDirection: 'row', gap: 12, paddingHorizontal: 24, paddingBottom: 48, paddingTop: 16 },
  backBtn: { borderRadius: 14, paddingVertical: 16, paddingHorizontal: 24, alignItems: 'center', backgroundColor: '#2A2A2A' },
  backBtnText: { fontFamily: 'PublicSans_600SemiBold', fontSize: 16, color: '#F4F4F9' },
  nextBtn: { flex: 2, backgroundColor: '#CCFF00', borderRadius: 14, paddingVertical: 16, alignItems: 'center' },
  nextBtnText: { fontFamily: 'PublicSans_700Bold', color: '#1A1A1A', fontSize: 15, letterSpacing: 1 },
});
