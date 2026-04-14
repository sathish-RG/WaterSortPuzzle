/**
 * useGameProgress
 *
 * Handles all AsyncStorage persistence for Water Sort Puzzle.
 *
 * Storage key prefix: wsp_
 *   wsp_progress        — master completion record (stars, bestMoves per level)
 *   wsp_game_<levelId>  — mid-game snapshot for a specific level
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { useState, useCallback, useEffect } from 'react';
import { Tube, GameHistory } from '../game/gameLogic';
import { getTotalLevels } from '../levels/levelData';

// ─── Storage Keys ─────────────────────────────────────────────────────────────

const KEYS = {
  progress: 'wsp_progress',
  game: (levelId: number) => `wsp_game_${levelId}`,
} as const;

// ─── Types ────────────────────────────────────────────────────────────────────

export interface LevelProgress {
  stars: number;       // 1–3
  bestMoves: number;
  completedAt: number; // Unix ms timestamp
}

/** Master record stored at wsp_progress */
export interface AllProgress {
  /** Keyed by level ID string ("1", "2", …) */
  completedLevels: Record<string, LevelProgress>;
}

/** Snapshot stored at wsp_game_<levelId> */
export interface SavedGame {
  levelId: number;
  tubes: Tube[];
  moves: number;
  history: GameHistory;
  savedAt: number; // Unix ms timestamp
}

// ─── Defaults ─────────────────────────────────────────────────────────────────

const DEFAULT_PROGRESS: AllProgress = {
  completedLevels: {},
};

// ─── Pure storage helpers (no React) ──────────────────────────────────────────

async function readProgress(): Promise<AllProgress> {
  try {
    const raw = await AsyncStorage.getItem(KEYS.progress);
    if (!raw) return DEFAULT_PROGRESS;
    return JSON.parse(raw) as AllProgress;
  } catch {
    return DEFAULT_PROGRESS;
  }
}

async function writeProgress(data: AllProgress): Promise<void> {
  await AsyncStorage.setItem(KEYS.progress, JSON.stringify(data));
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

export interface UseGameProgressReturn {
  /** Current master progress state */
  progress: AllProgress;
  /** True while the initial load is in progress */
  loading: boolean;
  /** Last storage error, if any */
  error: string | null;

  /**
   * Save a level completion — updates best stars & best moves,
   * then auto-unlocks the next level (by storing the completion record).
   */
  saveProgress: (
    levelId: number,
    stars: number,
    moves: number
  ) => Promise<void>;

  /**
   * Re-load all completion data from AsyncStorage and sync into state.
   * Useful after returning from a game screen.
   */
  loadAllProgress: () => Promise<AllProgress>;

  /**
   * Return true if the given level is currently playable.
   * Logic:
   *   - Level 1 is always unlocked.
   *   - Level N is unlocked if level N−1 has been completed (stars > 0).
   */
  isLevelUnlocked: (levelId: number) => boolean;

  /**
   * Persist a mid-game snapshot so the player can resume later.
   * The snapshot is keyed per level so multiple in-progress games
   * don't clobber each other.
   */
  saveCurrentGame: (
    levelId: number,
    tubes: Tube[],
    moves: number,
    history: GameHistory
  ) => Promise<void>;

  /**
   * Load a mid-game snapshot for the given level.
   * Returns null if no snapshot exists or it cannot be parsed.
   */
  loadCurrentGame: (levelId: number) => Promise<SavedGame | null>;

  /**
   * Wipe all progress + all in-game snapshots.
   * Intended for the Settings screen "Reset All Progress" action.
   */
  resetAllProgress: () => Promise<void>;
}

export function useGameProgress(): UseGameProgressReturn {
  const [progress, setProgress] = useState<AllProgress>(DEFAULT_PROGRESS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // ── Initial load on mount ────────────────────────────────────────────────
  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const data = await readProgress();
        if (mounted) setProgress(data);
      } catch (e: any) {
        if (mounted) setError(e?.message ?? 'Failed to load progress');
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => { mounted = false; };
  }, []);

  // ── saveProgress ──────────────────────────────────────────────────────────
  const saveProgress = useCallback(
    async (levelId: number, stars: number, moves: number) => {
      try {
        const current = await readProgress();
        const key = String(levelId);
        const existing = current.completedLevels[key];

        const updated: LevelProgress = {
          // Keep the best star count and lowest move count across attempts
          stars: existing ? Math.max(existing.stars, stars) : stars,
          bestMoves: existing ? Math.min(existing.bestMoves, moves) : moves,
          completedAt: Date.now(),
        };

        const next: AllProgress = {
          completedLevels: {
            ...current.completedLevels,
            [key]: updated,
          },
        };

        await writeProgress(next);
        setProgress(next);
        setError(null);

        // Clean up the in-game snapshot — level is done
        await AsyncStorage.removeItem(KEYS.game(levelId));
      } catch (e: any) {
        setError(e?.message ?? 'Failed to save progress');
      }
    },
    []
  );

  // ── loadAllProgress ───────────────────────────────────────────────────────
  const loadAllProgress = useCallback(async (): Promise<AllProgress> => {
    try {
      const data = await readProgress();
      setProgress(data);
      setError(null);
      return data;
    } catch (e: any) {
      const msg = e?.message ?? 'Failed to load progress';
      setError(msg);
      return DEFAULT_PROGRESS;
    }
  }, []);

  // ── isLevelUnlocked ───────────────────────────────────────────────────────
  const isLevelUnlocked = useCallback(
    (levelId: number): boolean => {
      if (levelId <= 1) return true;
      // Level N is unlocked if level N-1 is completed
      const prevKey = String(levelId - 1);
      const prevRecord = progress.completedLevels[prevKey];
      return prevRecord !== undefined && prevRecord.stars > 0;
    },
    [progress]
  );

  // ── saveCurrentGame ───────────────────────────────────────────────────────
  const saveCurrentGame = useCallback(
    async (
      levelId: number,
      tubes: Tube[],
      moves: number,
      history: GameHistory
    ): Promise<void> => {
      try {
        const snapshot: SavedGame = {
          levelId,
          tubes,
          moves,
          history,
          savedAt: Date.now(),
        };
        await AsyncStorage.setItem(
          KEYS.game(levelId),
          JSON.stringify(snapshot)
        );
        setError(null);
      } catch (e: any) {
        setError(e?.message ?? 'Failed to save game state');
      }
    },
    []
  );

  // ── loadCurrentGame ───────────────────────────────────────────────────────
  const loadCurrentGame = useCallback(
    async (levelId: number): Promise<SavedGame | null> => {
      try {
        const raw = await AsyncStorage.getItem(KEYS.game(levelId));
        if (!raw) return null;
        const snapshot = JSON.parse(raw) as SavedGame;
        // Sanity check: snapshot must belong to the right level
        if (snapshot.levelId !== levelId) return null;
        return snapshot;
      } catch {
        return null;
      }
    },
    []
  );

  // ── resetAllProgress ──────────────────────────────────────────────────────
  const resetAllProgress = useCallback(async (): Promise<void> => {
    try {
      // Collect all wsp_ keys from storage and remove them all
      const allKeys = await AsyncStorage.getAllKeys();
      const wspKeys = allKeys.filter(k => k.startsWith('wsp_'));
      if (wspKeys.length > 0) {
        await AsyncStorage.multiRemove(wspKeys);
      }
      setProgress(DEFAULT_PROGRESS);
      setError(null);
    } catch (e: any) {
      setError(e?.message ?? 'Failed to reset progress');
    }
  }, []);

  // ── Return ────────────────────────────────────────────────────────────────
  return {
    progress,
    loading,
    error,
    saveProgress,
    loadAllProgress,
    isLevelUnlocked,
    saveCurrentGame,
    loadCurrentGame,
    resetAllProgress,
  };
}
