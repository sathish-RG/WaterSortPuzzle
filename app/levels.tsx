import React, { useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Dimensions,
  ActivityIndicator,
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
  withSequence,
  withTiming,
  FadeInDown,
} from 'react-native-reanimated';
import { BannerAd, BannerAdSize } from '../ads/adsWrapper';

import LEVELS, { Difficulty } from '../levels/levelData';
import { BANNER_UNIT_ID } from '../ads/adConfig';
import {
  useGameProgress,
  LevelProgress,
} from '../hooks/useGameProgress';

type LevelRecord = LevelProgress | undefined;

// ─── Layout constants ─────────────────────────────────────────────────────────

const { width: W } = Dimensions.get('window');
const NUM_COLS = 4;
const H_PADDING = 16;
const CARD_GAP = 8;
const CARD_WIDTH =
  (W - H_PADDING * 2 - CARD_GAP * (NUM_COLS - 1)) / NUM_COLS;
const CARD_HEIGHT = CARD_WIDTH * 1.25;

// ─── Difficulty theme ─────────────────────────────────────────────────────────

const DIFF_THEME: Record<
  Difficulty,
  { border: string; badge: string; label: string }
> = {
  easy:   { border: '#2ED573', badge: 'rgba(46,213,115,0.18)', label: 'EASY' },
  medium: { border: '#FFA502', badge: 'rgba(255,165,2,0.18)',  label: 'MED' },
  hard:   { border: '#FF4757', badge: 'rgba(255,71,87,0.18)',  label: 'HARD' },
};

// ─── Sub-components ───────────────────────────────────────────────────────────

function StarRow({ stars }: { stars: number }) {
  return (
    <View style={styles.starRow}>
      {[1, 2, 3].map(s => (
        <Text
          key={s}
          style={[styles.starIcon, s <= stars ? styles.starFilled : styles.starEmpty]}
        >
          ★
        </Text>
      ))}
    </View>
  );
}

function DifficultyBadge({ difficulty }: { difficulty: Difficulty }) {
  const theme = DIFF_THEME[difficulty];
  return (
    <View style={[styles.badge, { backgroundColor: theme.badge }]}>
      <Text style={[styles.badgeText, { color: theme.border }]}>
        {theme.label}
      </Text>
    </View>
  );
}

// ─── Animated level card ──────────────────────────────────────────────────────

interface LevelCardProps {
  levelId: number;
  difficulty: Difficulty;
  unlocked: boolean;
  record?: LevelRecord;
  onPress: (levelId: number) => void;
  enterIndex: number;
}

function LevelCard({
  levelId,
  difficulty,
  unlocked,
  record,
  onPress,
  enterIndex,
}: LevelCardProps) {
  const scale = useSharedValue(1);
  const theme = DIFF_THEME[difficulty];
  const stars = record?.stars ?? 0;

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePress = () => {
    if (!unlocked) {
      // Shake briefly for locked
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      scale.value = withSequence(
        withTiming(1.06, { duration: 60 }),
        withSpring(1, { damping: 4, stiffness: 300 })
      );
      return;
    }
    // Satisfying bounce for unlocked
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    scale.value = withSequence(
      withTiming(0.88, { duration: 80 }),
      withSpring(1, { damping: 6, stiffness: 280, mass: 0.6 })
    );
    onPress(levelId);
  };

  const borderColor = unlocked ? theme.border : 'rgba(255,255,255,0.1)';

  return (
    <Animated.View
      entering={FadeInDown.delay(enterIndex * 35).duration(320).springify()}
      style={[styles.cardWrapper, animStyle]}
    >
      <TouchableOpacity
        activeOpacity={1}
        onPress={handlePress}
        style={{ width: '100%' }}
      >
        <LinearGradient
          colors={
            unlocked
              ? ['rgba(255,255,255,0.09)', 'rgba(255,255,255,0.04)']
              : ['rgba(255,255,255,0.03)', 'rgba(255,255,255,0.01)']
          }
          style={[
            styles.card,
            { borderColor },
          ]}
        >
          {/* Stars row — only shown if completed */}
          {stars > 0 ? (
            <StarRow stars={stars} />
          ) : (
            <View style={styles.starRowPlaceholder} />
          )}

          {/* Level number or lock */}
          {unlocked ? (
            <Text style={[styles.levelNumber, !unlocked && styles.levelNumberLocked]}>
              {String(levelId).padStart(2, '0')}
            </Text>
          ) : (
            <View style={styles.lockContainer}>
              <Text style={styles.lockIcon}>🔒</Text>
              <Text style={styles.levelNumberLocked}>
                {String(levelId).padStart(2, '0')}
              </Text>
            </View>
          )}

          {/* Difficulty badge */}
          {unlocked ? (
            <DifficultyBadge difficulty={difficulty} />
          ) : (
            <View style={styles.badgePlaceholder} />
          )}
        </LinearGradient>
      </TouchableOpacity>
    </Animated.View>
  );
}

// ─── Header stats ─────────────────────────────────────────────────────────────

function HeaderStats({
  completed,
  total,
}: {
  completed: number;
  total: number;
}) {
  const pct = Math.round((completed / total) * 100);
  return (
    <View style={styles.statsRow}>
      <View style={styles.statItem}>
        <Text style={styles.statValue}>{completed}</Text>
        <Text style={styles.statLabel}>Solved</Text>
      </View>
      <View style={styles.progressBarWrapper}>
        <View style={styles.progressBarBg}>
          <LinearGradient
            colors={['#667eea', '#764ba2']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={[styles.progressBarFill, { width: `${pct}%` }]}
          />
        </View>
        <Text style={styles.pctText}>{pct}%</Text>
      </View>
      <View style={styles.statItem}>
        <Text style={styles.statValue}>{total}</Text>
        <Text style={styles.statLabel}>Total</Text>
      </View>
    </View>
  );
}

// ─── Main screen ──────────────────────────────────────────────────────────────

export default function LevelsScreen() {
  const router = useRouter();
  const { progress, loading, isLevelUnlocked, loadAllProgress } = useGameProgress();

  // Refresh data every time this screen is focused
  const handleLevelPress = useCallback(
    (levelId: number) => {
      router.push(`/game/${levelId}` as any);
    },
    [router]
  );

  const completedCount = Object.keys(progress.completedLevels).length;

  return (
    <LinearGradient
      colors={['#0f0c29', '#302b63', '#24243e']}
      style={styles.screen}
    >
      <SafeAreaView style={styles.safeArea}>

        {/* ── Header ─────────────────────────────────────────────────────── */}
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => router.back()}
            style={styles.backBtn}
            hitSlop={8}
          >
            <Text style={styles.backBtnText}>‹</Text>
          </TouchableOpacity>

          <View style={styles.headerCenter}>
            <Text style={styles.headerTitle}>Select Level</Text>
            <Text style={styles.headerSub}>Water Sort Puzzle</Text>
          </View>

          {/* Spacer to balance back button */}
          <View style={styles.backBtn} />
        </View>

        {/* ── Progress bar ────────────────────────────────────────────────── */}
        <View style={styles.statsContainer}>
          <HeaderStats completed={completedCount} total={LEVELS.length} />
        </View>

        {/* ── Difficulty legend ────────────────────────────────────────────── */}
        <View style={styles.legend}>
          {(['easy', 'medium', 'hard'] as Difficulty[]).map(d => (
            <View key={d} style={styles.legendItem}>
              <View
                style={[
                  styles.legendDot,
                  { backgroundColor: DIFF_THEME[d].border },
                ]}
              />
              <Text style={styles.legendLabel}>{DIFF_THEME[d].label}</Text>
            </View>
          ))}
        </View>

        {/* ── Grid ──────────────────────────────────────────────────────────── */}
        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator color="#A29BFE" size="large" />
          </View>
        ) : (
          <FlatList
            data={LEVELS}
            keyExtractor={item => String(item.id)}
            numColumns={NUM_COLS}
            contentContainerStyle={styles.gridContent}
            columnWrapperStyle={styles.row}
            showsVerticalScrollIndicator={false}
            renderItem={({ item, index }) => {
              const unlocked = isLevelUnlocked(item.id);
              const record = progress.completedLevels[String(item.id)];
              return (
                <LevelCard
                  levelId={item.id}
                  difficulty={item.difficulty}
                  unlocked={unlocked}
                  record={record}
                  onPress={handleLevelPress}
                  enterIndex={index}
                />
              );
            }}
          />
        )}

        <View style={styles.bannerContainer}>
          <BannerAd
            unitId={BANNER_UNIT_ID}
            size={BannerAdSize.ANCHORED_ADAPTIVE_BANNER}
            requestOptions={{ requestNonPersonalizedAdsOnly: true }}
          />
        </View>
      </SafeAreaView>
    </LinearGradient>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  screen: { flex: 1 },
  safeArea: { flex: 1 },

  // ── Header ──────────────────────────────────────────────────────────────
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: Platform.OS === 'android' ? 12 : 4,
    paddingBottom: 12,
  },
  backBtn: {
    width: 36,
    height: 36,
    justifyContent: 'center',
    alignItems: 'center',
  },
  backBtnText: {
    color: '#fff',
    fontSize: 28,
    fontWeight: '300',
    lineHeight: 32,
  },
  headerCenter: { alignItems: 'center' },
  headerTitle: {
    color: '#fff',
    fontSize: 20,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  headerSub: {
    color: 'rgba(200,165,255,0.65)',
    fontSize: 12,
    marginTop: 1,
    letterSpacing: 1.5,
    textTransform: 'uppercase',
  },

  // ── Stats bar ────────────────────────────────────────────────────────────
  statsContainer: {
    paddingHorizontal: H_PADDING,
    paddingBottom: 10,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  statItem: { alignItems: 'center', width: 44 },
  statValue: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '700',
  },
  statLabel: {
    color: 'rgba(255,255,255,0.4)',
    fontSize: 10,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  progressBarWrapper: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
  },
  progressBarBg: {
    width: '100%',
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(255,255,255,0.1)',
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 3,
  },
  pctText: {
    color: 'rgba(255,255,255,0.45)',
    fontSize: 10,
    fontWeight: '600',
  },

  // ── Legend ───────────────────────────────────────────────────────────────
  legend: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 16,
    paddingBottom: 12,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  legendDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  legendLabel: {
    color: 'rgba(255,255,255,0.5)',
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 0.8,
  },

  // ── Grid ─────────────────────────────────────────────────────────────────
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  gridContent: {
    paddingHorizontal: H_PADDING,
    paddingBottom: 32,
  },
  row: {
    gap: CARD_GAP,
    marginBottom: CARD_GAP,
  },

  // ── Card ─────────────────────────────────────────────────────────────────
  cardWrapper: {
    width: CARD_WIDTH,
    height: CARD_HEIGHT,
  },
  card: {
    width: CARD_WIDTH,
    height: CARD_HEIGHT,
    borderRadius: 14,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
    paddingHorizontal: 4,
    overflow: 'hidden',
  },

  // Stars
  starRow: {
    flexDirection: 'row',
    gap: 1,
    height: 14,
  },
  starRowPlaceholder: { height: 14 },
  starIcon: { fontSize: 10 },
  starFilled: { color: '#FFD700' },
  starEmpty: { color: 'rgba(255,255,255,0.15)' },

  // Level number
  levelNumber: {
    color: '#fff',
    fontSize: 24,
    fontWeight: '800',
    letterSpacing: -0.5,
    textAlign: 'center',
  },
  levelNumberLocked: {
    color: 'rgba(255,255,255,0.25)',
    fontSize: 16,
    fontWeight: '700',
    textAlign: 'center',
  },

  // Lock
  lockContainer: {
    alignItems: 'center',
    gap: 2,
  },
  lockIcon: { fontSize: 18 },

  // Difficulty badge
  badge: {
    borderRadius: 6,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  badgeText: {
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  badgePlaceholder: { height: 18 },

  // ── Banner ───────────────────────────────────────────────────────────────
  bannerContainer: {
    width: '100%',
    alignItems: 'center',
    paddingTop: 8,
  },
});
