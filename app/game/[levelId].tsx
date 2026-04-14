import React, { useState, useCallback, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  Dimensions,
  ScrollView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import Animated, {
  FadeIn,
  FadeInDown,
  FadeOut,
} from 'react-native-reanimated';

import TubeComponent from '../../components/TubeComponent';
import ConfettiOverlay from '../../components/ConfettiOverlay';
import {
  Tube,
  pourWater,
  canPour,
  isWon,
  undoMove,
  GameHistory,
} from '../../game/gameLogic';
import { getLevel } from '../../levels/levelData';
import { useGameProgress } from '../../hooks/useGameProgress';
import { RewardedAd, RewardedAdEventType, InterstitialAd, AdEventType } from '../../ads/adsWrapper';
import { INTERSTITIAL_UNIT_ID, REWARDED_UNIT_ID, INTERSTITIAL_FREQUENCY } from '../../ads/adConfig';

// ─── Session trackers ─────────────────────────────────────────────────────────

let sessionCounter = 0;

// ─── Screen dimensions ────────────────────────────────────────────────────────

const { width: SCREEN_WIDTH } = Dimensions.get('window');

// ─── Star rating ──────────────────────────────────────────────────────────────

function calculateStars(movesTaken: number, maxMoves: number): 1 | 2 | 3 {
  if (movesTaken <= maxMoves) return 3;
  if (movesTaken <= Math.floor(maxMoves * 1.5)) return 2;
  return 1;
}

// ─── Hint logic ───────────────────────────────────────────────────────────────

function findValidMove(tubes: Tube[]): [number, number] | null {
  for (let i = 0; i < tubes.length; i++) {
    for (let j = 0; j < tubes.length; j++) {
      if (i === j) continue;
      // Valid if we can pour from i to j
      if (canPour(tubes[i], tubes[j])) {
        // Prevent useless loop: don't pour into an empty tube if `i` is a completed single color
        const tI = tubes[i];
        if (tI.length === 4 && new Set(tI).size === 1) continue;
        return [i, j];
      }
    }
  }
  return null;
}

// ─── StarDisplay ──────────────────────────────────────────────────────────────

function StarDisplay({ stars }: { stars: 1 | 2 | 3 }) {
  return (
    <View style={styles.starsRow}>
      {[1, 2, 3].map((s, i) => (
        <Animated.Text
          key={s}
          entering={FadeInDown.delay(i * 120).duration(300).springify()}
          style={[styles.star, s <= stars ? styles.starFilled : styles.starEmpty]}
        >
          ★
        </Animated.Text>
      ))}
    </View>
  );
}

// ─── TopBar ───────────────────────────────────────────────────────────────────

function TopBar({
  levelId,
  moves,
  onUndo,
  onRestart,
  canUndo,
}: {
  levelId: number;
  moves: number;
  onUndo: () => void;
  onRestart: () => void;
  canUndo: boolean;
}) {
  const router = useRouter();

  return (
    <View style={styles.topBar}>
      <TouchableOpacity onPress={() => router.back()} style={styles.topBarBtn} hitSlop={8}>
        <Text style={styles.topBarBtnText}>‹</Text>
      </TouchableOpacity>

      <View style={styles.topBarCenter}>
        <Text style={styles.levelLabel}>Level {levelId}</Text>
        <View style={styles.movePill}>
          <Text style={styles.moveText}>🎯 {moves} moves</Text>
        </View>
      </View>

      <View style={styles.topBarActions}>
        <TouchableOpacity
          onPress={onUndo}
          disabled={!canUndo}
          style={[styles.iconBtn, !canUndo && styles.iconBtnDisabled]}
          hitSlop={8}
        >
          <Text style={styles.iconBtnText}>↩</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={onRestart} style={styles.iconBtn} hitSlop={8}>
          <Text style={styles.iconBtnText}>↺</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

// ─── WinModal ─────────────────────────────────────────────────────────────────

function WinModal({
  visible,
  stars,
  moves,
  onNext,
  onRestart,
  onMenu,
}: {
  visible: boolean;
  stars: 1 | 2 | 3;
  moves: number;
  onNext: () => void;
  onRestart: () => void;
  onMenu: () => void;
}) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      statusBarTranslucent
    >
      <Animated.View entering={FadeIn.duration(350)} style={styles.modalOverlay}>
        {/* Confetti bursts from the center of the overlay */}
        <ConfettiOverlay trigger={visible} />

        <Animated.View entering={FadeInDown.delay(150).duration(400).springify()}>
          <LinearGradient
            colors={['#1a0533', '#0d1f5c', '#0a2a4a']}
            style={styles.modalCard}
          >
            <Text style={styles.modalEmoji}>🎉</Text>

            <Text style={styles.modalTitle}>Puzzle Solved!</Text>
            <Text style={styles.modalSubtitle}>
              Completed in {moves} move{moves !== 1 ? 's' : ''}
            </Text>

            <StarDisplay stars={stars} />

            <Text style={styles.starLabel}>
              {stars === 3 ? 'Perfect! 🏆' : stars === 2 ? 'Well done! 👏' : 'Good job! 💪'}
            </Text>

            <View style={styles.modalDivider} />

            <TouchableOpacity style={styles.modalBtnPrimary} onPress={onNext}>
              <LinearGradient
                colors={['#667eea', '#764ba2']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.modalBtnGradient}
              >
                <Text style={styles.modalBtnPrimaryText}>Next Level →</Text>
              </LinearGradient>
            </TouchableOpacity>

            <View style={styles.modalBtnRow}>
              <TouchableOpacity style={styles.modalBtnSecondary} onPress={onRestart}>
                <Text style={styles.modalBtnSecondaryText}>↺ Retry</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.modalBtnSecondary} onPress={onMenu}>
                <Text style={styles.modalBtnSecondaryText}>⊞ Menu</Text>
              </TouchableOpacity>
            </View>
          </LinearGradient>
        </Animated.View>
      </Animated.View>
    </Modal>
  );
}

// ─── GameScreen ───────────────────────────────────────────────────────────────

export default function GameScreen() {
  const { levelId } = useLocalSearchParams<{ levelId: string }>();
  const router = useRouter();
  const parsedLevelId = parseInt(levelId ?? '1', 10);
  const level = getLevel(parsedLevelId);

  // ── Progress hook ──────────────────────────────────────────────────────────
  const { saveProgress, saveCurrentGame, loadCurrentGame } = useGameProgress();

  // ── Game state ─────────────────────────────────────────────────────────────
  const [tubes, setTubes] = useState<Tube[]>(
    level?.tubes.map(t => [...t]) ?? []
  );
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [moves, setMoves] = useState(0);
  const [history, setHistory] = useState<GameHistory>([]);
  const [won, setWon] = useState(false);
  const initialTubes = useRef<Tube[]>(level?.tubes.map(t => [...t]) ?? []);

  // ── Ads state ──────────────────────────────────────────────────────────────
  const [hintMove, setHintMove] = useState<[number, number] | null>(null);
  const [isRewardedLoaded, setIsRewardedLoaded] = useState(false);
  const rewardedAdRef = useRef<RewardedAd | null>(null);
  const interstitialAdRef = useRef<InterstitialAd | null>(null);

  // Load Ads on mount 
  useEffect(() => {
    // Rewarded
    const rewarded = RewardedAd.createForAdRequest(REWARDED_UNIT_ID, { requestNonPersonalizedAdsOnly: true });
    
    const rewSubLoaded = rewarded.addAdEventListener(RewardedAdEventType.LOADED, () => setIsRewardedLoaded(true));
    const rewSubEarned = rewarded.addAdEventListener(RewardedAdEventType.EARNED_REWARD, () => {
      setHintMove(null); // Force React change
      setTimeout(() => {
        setHintMove(findValidMove(tubes));
      }, 100);
    });
    const rewSubClosed = rewarded.addAdEventListener(AdEventType.CLOSED, () => {
      setIsRewardedLoaded(false);
      rewarded.load(); // reload for next hint
    });
    
    rewarded.load();
    rewardedAdRef.current = rewarded;

    // Interstitial
    const interstitial = InterstitialAd.createForAdRequest(INTERSTITIAL_UNIT_ID, { requestNonPersonalizedAdsOnly: true });
    const intSubClosed = interstitial.addAdEventListener(AdEventType.CLOSED, () => {
      interstitial.load();
    });
    interstitial.load();
    interstitialAdRef.current = interstitial;

    return () => {
      rewSubLoaded(); rewSubEarned(); rewSubClosed(); intSubClosed();
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // single initialization for the lifetime of this component instance

  // ── Resume saved mid-game snapshot on mount ────────────────────────────────
  useEffect(() => {
    let active = true;
    (async () => {
      const saved = await loadCurrentGame(parsedLevelId);
      if (saved && active && !won) {
        setTubes(saved.tubes);
        setMoves(saved.moves);
        setHistory(saved.history);
      }
    })();
    return () => { active = false; };
  // Only run once on mount
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [parsedLevelId]);

  // ── 2-row layout when > 5 tubes ────────────────────────────────────────────
  const totalTubes = tubes.length;
  const useDoubleRow = totalTubes > 5;
  const topRowCount = useDoubleRow ? Math.ceil(totalTubes / 2) : totalTubes;
  const topRow = tubes.slice(0, topRowCount);
  const bottomRow = useDoubleRow ? tubes.slice(topRowCount) : [];

  // ── Win detection ──────────────────────────────────────────────────────────
  useEffect(() => {
    if (tubes.length > 0 && isWon(tubes)) {
      setTimeout(async () => {
        const earnedStars = calculateStars(moves, level?.maxMoves ?? 999);
        // Persist result → unlocks next level
        await saveProgress(parsedLevelId, earnedStars, moves);
        // Heavy win haptic
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        setWon(true);
      }, 250);
    }
  }, [tubes]);

  // ── Tube press ─────────────────────────────────────────────────────────────
  const handleTubePress = useCallback(
    (index: number) => {
      if (won) return;

      // First tap → select
      if (selectedIndex === null) {
        if (tubes[index].length === 0) return;
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); // 🔵 light
        setSelectedIndex(index);
        return;
      }

      // Same tube → deselect
      if (selectedIndex === index) {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        setSelectedIndex(null);
        return;
      }

      const fromTube = tubes[selectedIndex];
      const toTube = tubes[index];

      // Invalid pour → warning + re-select if target has water
      if (!canPour(fromTube, toTube)) {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
        setSelectedIndex(tubes[index].length > 0 ? index : null);
        return;
      }

      // Clear hints on successful valid move
      setHintMove(null);

      // Valid pour → 🟡 medium haptic
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

      const snapshot: Tube[] = tubes.map(t => [...t]);
      const newTubes = pourWater(tubes, selectedIndex, index);
      const newHistory = [...history, snapshot];
      const newMoves = moves + 1;

      setHistory(newHistory);
      setTubes(newTubes);
      setMoves(newMoves);
      setSelectedIndex(null);

      // Persist mid-game snapshot (fire-and-forget)
      saveCurrentGame(parsedLevelId, newTubes, newMoves, newHistory);
    },
    [selectedIndex, tubes, moves, history, won, parsedLevelId, saveCurrentGame]
  );

  // ── Undo ───────────────────────────────────────────────────────────────────
  const handleUndo = useCallback(() => {
    if (history.length === 0) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const { previousState, newHistory } = undoMove(history);
    if (previousState) {
      setTubes(previousState);
      setHistory(newHistory);
      setMoves(prev => Math.max(0, prev - 1));
      setSelectedIndex(null);
      setHintMove(null);
      setWon(false);
    }
  }, [history]);

  // ── Restart ────────────────────────────────────────────────────────────────
  const handleRestart = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    setTubes(initialTubes.current.map(t => [...t]));
    setHistory([]);
    setMoves(0);
    setSelectedIndex(null);
    setWon(false);
  }, []);

  // ── Navigation ─────────────────────────────────────────────────────────────
  const handleNextLevel = useCallback(() => {
    setWon(false);
    sessionCounter++;
    
    // Check if we should show interstitial
    if (sessionCounter % INTERSTITIAL_FREQUENCY === 0) {
      if (interstitialAdRef.current?.loaded) {
        interstitialAdRef.current.show().catch(() => {});
      }
    }
    
    router.replace(`/game/${parsedLevelId + 1}` as any);
  }, [parsedLevelId, router]);

  const handleMenu = useCallback(() => {
    router.push('/');
  }, [router]);

  // ── Level not found ────────────────────────────────────────────────────────
  if (!level) {
    return (
      <LinearGradient colors={['#0f0c29', '#302b63', '#24243e']} style={styles.screen}>
        <SafeAreaView style={styles.centeredFull}>
          <Text style={styles.errorText}>Level {parsedLevelId} not found.</Text>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtnFallback}>
            <Text style={styles.modalBtnPrimaryText}>Go Back</Text>
          </TouchableOpacity>
        </SafeAreaView>
      </LinearGradient>
    );
  }

  const stars = calculateStars(moves, level.maxMoves);

  // ── Tube row renderer ──────────────────────────────────────────────────────
  const renderRow = (rowTubes: Tube[], indexOffset: number) => (
    <View style={styles.tubeRow}>
      {rowTubes.map((tube, rowIndex) => {
        const absoluteIndex = rowIndex + indexOffset;
        let isHinted = false;
        if (hintMove) {
           isHinted = hintMove[0] === absoluteIndex || hintMove[1] === absoluteIndex;
        }

        return (
          <View key={absoluteIndex} style={styles.tubeWrapper}>
            {isHinted && (
              <Animated.View entering={FadeIn.duration(400)} style={styles.hintGlow} />
            )}
            <TubeComponent
              colors={tube}
              isSelected={selectedIndex === absoluteIndex}
              isEmpty={tube.length === 0}
              onPress={() => handleTubePress(absoluteIndex)}
            />
          </View>
        );
      })}
    </View>
  );

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <LinearGradient colors={['#0f0c29', '#302b63', '#24243e']} style={styles.screen}>
      <SafeAreaView style={styles.safeArea}>
        <TopBar
          levelId={parsedLevelId}
          moves={moves}
          onUndo={handleUndo}
          onRestart={handleRestart}
          canUndo={history.length > 0}
        />

        <Text style={styles.levelName}>Level {parsedLevelId} · {level.difficulty.toUpperCase()}</Text>

        {/* Tube board */}
        <ScrollView
          contentContainerStyle={styles.boardContainer}
          scrollEnabled={false}
          showsVerticalScrollIndicator={false}
        >
          {renderRow(topRow, 0)}
          {useDoubleRow && bottomRow.length > 0 && renderRow(bottomRow, topRowCount)}
        </ScrollView>

        {/* Bottom hint or Get Hint Button */}
        <Animated.View
          key={selectedIndex !== null ? 'pour' : 'select'}
          entering={FadeIn.duration(200)}
          style={styles.hintContainer}
        >
          {selectedIndex !== null ? (
            <Text style={styles.hintText}>Tap another tube to pour 💧</Text>
          ) : (
            <TouchableOpacity 
              style={[styles.getHintBtn, !isRewardedLoaded && styles.getHintBtnDisabled]}
              onPress={() => {
                if (isRewardedLoaded && rewardedAdRef.current) {
                  rewardedAdRef.current.show().catch(() => {});
                }
              }}
              disabled={!isRewardedLoaded || won}
            >
              <Text style={styles.getHintBtnText}>
                {isRewardedLoaded ? '💡 Get a Hint' : '⏳ Loading Ad...'}
              </Text>
            </TouchableOpacity>
          )}
        </Animated.View>
      </SafeAreaView>

      {/* Win modal + confetti */}
      <WinModal
        visible={won}
        stars={stars}
        moves={moves}
        onNext={handleNextLevel}
        onRestart={handleRestart}
        onMenu={handleMenu}
      />
    </LinearGradient>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  screen: { flex: 1 },
  safeArea: { flex: 1 },
  centeredFull: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  errorText: {
    color: '#fff',
    fontSize: 18,
    marginBottom: 20,
  },
  backBtnFallback: {
    backgroundColor: '#6C5CE7',
    paddingVertical: 14,
    paddingHorizontal: 28,
    borderRadius: 14,
  },

  // ── Top bar ───────────────────────────────────────────────────────────────
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: Platform.OS === 'android' ? 12 : 4,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.08)',
  },
  topBarBtn: {
    width: 36,
    height: 36,
    justifyContent: 'center',
    alignItems: 'center',
  },
  topBarBtnText: {
    color: '#fff',
    fontSize: 28,
    fontWeight: '300',
    lineHeight: 32,
  },
  topBarCenter: {
    alignItems: 'center',
    gap: 4,
  },
  levelLabel: {
    color: '#E2C8FF',
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 1.2,
    textTransform: 'uppercase',
  },
  movePill: {
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 3,
  },
  moveText: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '600',
  },
  topBarActions: {
    flexDirection: 'row',
    gap: 6,
  },
  iconBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(255,255,255,0.12)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconBtnDisabled: { opacity: 0.35 },
  iconBtnText: { color: '#fff', fontSize: 20 },

  // ── Board ─────────────────────────────────────────────────────────────────
  levelName: {
    color: 'rgba(200, 165, 255, 0.7)',
    fontSize: 13,
    fontWeight: '500',
    textAlign: 'center',
    letterSpacing: 2,
    textTransform: 'uppercase',
    marginTop: 6,
    marginBottom: 4,
  },
  boardContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 16,
    gap: 32,
  },
  tubeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    alignItems: 'flex-end',
  },
  hintContainer: {
    paddingBottom: 20,
    alignItems: 'center',
    justifyContent: 'center',
    height: 60,
  },
  hintText: {
    color: 'rgba(255,255,255,0.4)',
    fontSize: 13,
    textAlign: 'center',
    letterSpacing: 0.3,
  },
  tubeWrapper: {
    padding: 0,
    margin: 0,
    position: 'relative',
    justifyContent: 'center',
    alignItems: 'center',
  },
  hintGlow: {
    position: 'absolute',
    top: -10,
    left: -10,
    right: -10,
    bottom: -10,
    backgroundColor: 'rgba(255, 215, 0, 0.25)',
    borderRadius: 16,
    borderWidth: 2,
    borderColor: '#FFD700',
    zIndex: -1,
  },
  getHintBtn: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  getHintBtnDisabled: {
    opacity: 0.4,
  },
  getHintBtnText: {
    color: '#FFD700',
    fontWeight: '700',
    fontSize: 14,
  },

  // ── Win modal ─────────────────────────────────────────────────────────────
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.75)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  modalCard: {
    width: SCREEN_WIDTH - 48,
    maxWidth: 360,
    borderRadius: 28,
    padding: 32,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
    shadowColor: '#7C3AED',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.6,
    shadowRadius: 24,
    elevation: 20,
  },
  modalEmoji: {
    fontSize: 52,
    marginBottom: 12,
  },
  modalTitle: {
    color: '#fff',
    fontSize: 28,
    fontWeight: '800',
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  modalSubtitle: {
    color: 'rgba(255,255,255,0.55)',
    fontSize: 15,
    marginBottom: 20,
  },
  starsRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 8,
  },
  star: { fontSize: 44 },
  starFilled: {
    color: '#FFD700',
    textShadowColor: '#FFD700',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 12,
  },
  starEmpty: { color: 'rgba(255,255,255,0.15)' },
  starLabel: {
    color: 'rgba(255,255,255,0.65)',
    fontSize: 15,
    marginBottom: 24,
    fontWeight: '500',
  },
  modalDivider: {
    width: '100%',
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.1)',
    marginBottom: 24,
  },
  modalBtnPrimary: {
    width: '100%',
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 12,
  },
  modalBtnGradient: {
    paddingVertical: 16,
    alignItems: 'center',
    borderRadius: 16,
  },
  modalBtnPrimaryText: {
    color: '#fff',
    fontSize: 17,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  modalBtnRow: {
    flexDirection: 'row',
    gap: 12,
    width: '100%',
  },
  modalBtnSecondary: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.1)',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
  },
  modalBtnSecondaryText: {
    color: 'rgba(255,255,255,0.85)',
    fontSize: 15,
    fontWeight: '600',
  },
});
