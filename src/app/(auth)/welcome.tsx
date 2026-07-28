import React, { useRef, useState } from 'react';
import {
  View, Text, StyleSheet, Dimensions, TouchableOpacity,
  FlatList, ViewToken,
} from 'react-native';
import { useRouter } from 'expo-router';

const { width } = Dimensions.get('window');

const SLIDES = [
  {
    id: '1',
    emoji: '🏀',
    title: 'FIND YOUR\nRUN',
    subtitle: 'Discover open courts near you across Sweden and join pickup games instantly.',
  },
  {
    id: '2',
    emoji: '🤝',
    title: 'BUILD YOUR\nCREW',
    subtitle: "See who's playing, what skill level, and fill up courts with real ballers.",
  },
  {
    id: '3',
    emoji: '📍',
    title: 'POST YOUR\nCOURT',
    subtitle: 'Have a court and need players? Post it in seconds — indoors or outdoors.',
  },
];

export default function WelcomeScreen() {
  const router = useRouter();
  const [activeIndex, setActiveIndex] = useState(0);
  const flatRef = useRef<FlatList>(null);

  const onViewableItemsChanged = useRef(({ viewableItems }: { viewableItems: ViewToken[] }) => {
    if (viewableItems.length > 0) setActiveIndex(viewableItems[0].index ?? 0);
  }).current;

  function handleNext() {
    if (activeIndex < SLIDES.length - 1) {
      flatRef.current?.scrollToIndex({ index: activeIndex + 1, animated: true });
    } else {
      router.push('/(auth)/login');
    }
  }

  return (
    <View style={styles.container}>
      <FlatList
        ref={flatRef}
        data={SLIDES}
        keyExtractor={s => s.id}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onViewableItemsChanged={onViewableItemsChanged}
        viewabilityConfig={{ viewAreaCoveragePercentThreshold: 50 }}
        renderItem={({ item }) => (
          <View style={styles.slide}>
            <View style={styles.emojiContainer}>
              <Text style={styles.emoji}>{item.emoji}</Text>
            </View>
            <Text style={styles.title}>{item.title}</Text>
            <Text style={styles.subtitle}>{item.subtitle}</Text>
          </View>
        )}
      />

      <View style={styles.footer}>
        <View style={styles.dots}>
          {SLIDES.map((_, i) => (
            <View
              key={i}
              style={[styles.dot, i === activeIndex && styles.dotActive]}
            />
          ))}
        </View>

        <TouchableOpacity style={styles.btn} onPress={handleNext}>
          <Text style={styles.btnText}>
            {activeIndex < SLIDES.length - 1 ? 'NEXT' : 'GET STARTED'}
          </Text>
        </TouchableOpacity>

        {activeIndex < SLIDES.length - 1 && (
          <TouchableOpacity onPress={() => router.push('/(auth)/login')}>
            <Text style={styles.skip}>Skip</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#1A1A1A' },
  slide: {
    width,
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 40,
    paddingTop: 80,
  },
  emojiContainer: {
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: '#2A2A2A',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 40,
    borderWidth: 2,
    borderColor: '#CCFF00',
  },
  emoji: { fontSize: 64 },
  title: {
    fontFamily: 'Anton_400Regular',
    fontSize: 48,
    color: '#CCFF00',
    textAlign: 'center',
    marginBottom: 16,
    lineHeight: 52,
  },
  subtitle: {
    fontFamily: 'PublicSans_400Regular',
    fontSize: 17,
    textAlign: 'center',
    lineHeight: 26,
    color: '#9090A0',
  },
  footer: { paddingHorizontal: 32, paddingBottom: 60, alignItems: 'center', gap: 20 },
  dots: { flexDirection: 'row', gap: 8 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#2A2A2A' },
  dotActive: { width: 24, backgroundColor: '#CCFF00' },
  btn: {
    backgroundColor: '#CCFF00',
    borderRadius: 16,
    paddingVertical: 16,
    width: '100%',
    alignItems: 'center',
  },
  btnText: {
    fontFamily: 'PublicSans_700Bold',
    color: '#1A1A1A',
    fontSize: 16,
    letterSpacing: 1,
  },
  skip: {
    fontFamily: 'PublicSans_400Regular',
    fontSize: 15,
    color: '#9090A0',
  },
});
