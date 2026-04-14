import React, { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withRepeat,
  withSequence,
  withTiming,
  withDelay,
  FadeInDown,
  FadeIn,
  Easing,
} from 'react-native-reanimated';
import { useGameProgress } from '../hooks/useGameProgress';
import { getTotalLevels } from '../levels/levelData';

const { width: W, height: H } = Dimensions.get('window');

// ─── Ambient Blob Animation ───────────────────────────────────────────────────

interface BlobProps {
  color: string;
  size: number;
  initialX: number;
  initialY: number;
  duration: number;
  delay: number;
}

function AmbientBlob({ color, size, initialX, initialY, duration, delay }: BlobProps) {
  const translateX = useSharedValue(initialX);
  const translateY = useSharedValue(initialY);

  useEffect(() => {
    // Random wandering motion
    translateX.value = withDelay(
      delay,
      withRepeat(
        withTiming(initialX + (Math.random() * 100 - 50), {
          duration: duration * 1.2,
          easing: Easing.inOut(Easing.sin),
        }),
        -1,
        true
      )
    );

    translateY.value = withDelay(
      delay,
      withRepeat(
        withTiming(initialY + (Math.random() * 150 - 75), {
          duration,
          easing: Easing.inOut(Easing.sin),
        }),
        -1,
        true
      )
    );
  }, []);

  const animStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: translateX.value },
      { translateY: translateY.value },
    ],
  }));

  return (
    <Animated.View
      style={[
        styles.blob,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: color,
        },
        animStyle,
      ]}
    />
  );
}

const BLOBS: BlobProps[] = [
  { color: 'rgba(255, 71, 87, 0.4)', size: 300, initialX: -50, initialY: H * 0.1, duration: 8000, delay: 0 },
  { color: 'rgba(47, 134, 235, 0.4)', size: 400, initialX: W * 0.4, initialY: H * 0.5, duration: 10000, delay: 500 },
  { color: 'rgba(46, 213, 115, 0.3)', size: 350, initialX: -100, initialY: H * 0.7, duration: 9000, delay: 1000 },
  { color: 'rgba(162, 155, 254, 0.4)', size: 280, initialX: W * 0.6, initialY: -50, duration: 11000, delay: 200 },
];

// ─── Play Button ──────────────────────────────────────────────────────────────

interface PlayButtonProps {
  label: string;
  onPress: () => void;
  emoji: string;
}

function PlayButton({ label, onPress, emoji }: PlayButtonProps) {
  const scale = useSharedValue(1);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    scale.value = withSequence(
      withTiming(0.92, { duration: 100 }),
      withSpring(1, { damping: 12, stiffness: 250 })
    );
    onPress();
  };

  return (
    <Animated.View
      entering={FadeInDown.delay(300).duration(500).springify()}
      style={[styles.playBtnWrapper, animStyle]}
    >
      <TouchableOpacity activeOpacity={1} onPress={handlePress} style={{ width: '100%' }}>
        <LinearGradient
          colors={['#4facfe', '#00f2fe']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.playBtn}
        >
          <Text style={styles.playBtnEmoji}>{emoji}</Text>
          <Text style={styles.playBtnLabel}>{label}</Text>
        </LinearGradient>
      </TouchableOpacity>
    </Animated.View>
  );
}

// ─── Home Screen ──────────────────────────────────────────────────────────────

export default function HomeScreen() {
  const router = useRouter();
  const { progress } = useGameProgress();
  const total = getTotalLevels();

  const completedIds = Object.keys(progress.completedLevels);
  const completed = completedIds.length;
  
  // Find next level
  const nextLevelId = (() => {
    for (let i = 1; i <= total; i++) {
      if (!progress.completedLevels[String(i)]) return i;
    }
    return 1;
  })();

  return (
    <View style={styles.screen}>
      {/* Dark background base */}
      <View style={StyleSheet.absoluteFillObject} backgroundColor="#0A0A1A" />

      {/* Ambient color blobs */}
      {BLOBS.map((b, i) => (
        <AmbientBlob key={i} {...b} />
      ))}

      {/* Blur overlay to fuse blobs (since React Native lacks CSS BackdropFilter blur natively without expo-blur, 
          we use a semi-transparent base to soften if possible, but the blobs are naturally soft due to large size and low opacity) */}
      <View style={[StyleSheet.absoluteFillObject, { backgroundColor: 'rgba(10, 10, 26, 0.4)' }]} pointerEvents="none" />

      <SafeAreaView style={styles.safeArea}>
        {/* Settings Header */}
        <View style={styles.header}>
          <TouchableOpacity 
            onPress={() => router.push('/settings')} 
            style={styles.settingsBtn}
            hitSlop={{ top: 15, bottom: 15, left: 15, right: 15 }}
          >
            <Text style={styles.settingsIcon}>⚙️</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.content}>
          {/* Logo & title */}
          <Animated.View
            entering={FadeInDown.delay(100).duration(600).springify()}
            style={styles.titleBlock}
          >
            <Text style={styles.dropIcon}>💧</Text>
            <Text style={styles.titleMain}>Water Sort</Text>
            <Text style={styles.titleSub}>P U Z Z L E</Text>
          </Animated.View>

          {/* Spacer */}
          <View style={{ height: 60 }} />

          {/* Controls */}
          <View style={styles.controls}>
            <PlayButton 
              label={completed > 0 ? "Continue" : "Play"} 
              emoji="▶️"
              onPress={() => router.push(`/game/${nextLevelId}` as any)} 
            />

            <Animated.View entering={FadeInDown.delay(400).duration(500).springify()}>
              <TouchableOpacity 
                style={styles.levelsBtn}
                onPress={() => router.push('/levels')}
              >
                <Text style={styles.levelsBtnText}>Levels</Text>
              </TouchableOpacity>
            </Animated.View>
          </View>
        </View>
      </SafeAreaView>
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  
  // ── Blobs ──
  blob: {
    position: 'absolute',
    // We add a large blur effect using standard shadow on iOS, though it requires specific setup.
    // The soft rgba color itself provides the 'blobby' ambient feel.
    shadowColor: '#000',
    shadowOpacity: 0.8,
    shadowRadius: 50,
  },

  // ── Header ──
  header: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    paddingHorizontal: 24,
    paddingTop: Platform.OS === 'android' ? 16 : 8,
  },
  settingsBtn: {
    width: 44,
    height: 44,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
  },
  settingsIcon: {
    fontSize: 22,
  },

  // ── Content ──
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
    paddingBottom: 40,
  },

  // ── Title ──
  titleBlock: {
    alignItems: 'center',
  },
  dropIcon: {
    fontSize: 72,
    marginBottom: 8,
    // Add glowing shadow to emoji
    textShadowColor: '#4facfe',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 30,
  },
  titleMain: {
    color: '#ffffff',
    fontSize: 52,
    fontWeight: '900',
    letterSpacing: -1.5,
    textAlign: 'center',
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 0, height: 4 },
    textShadowRadius: 8,
  },
  titleSub: {
    color: 'rgba(255, 255, 255, 0.7)',
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: 6,
    marginTop: 4,
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },

  // ── Controls ──
  controls: {
    width: '100%',
    alignItems: 'center',
    gap: 16,
  },
  playBtnWrapper: {
    width: '100%',
    borderRadius: 24,
    shadowColor: '#00f2fe',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 8,
  },
  playBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 18,
    borderRadius: 24,
    gap: 12,
  },
  playBtnEmoji: {
    fontSize: 24,
  },
  playBtnLabel: {
    color: '#ffffff',
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  
  levelsBtn: {
    paddingVertical: 16,
    paddingHorizontal: 40,
    borderRadius: 24,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.15)',
  },
  levelsBtnText: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: '700',
  },
});
