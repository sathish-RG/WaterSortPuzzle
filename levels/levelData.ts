/**
 * Water Sort Puzzle — Level Data
 *
 * Structure:
 *  - Easy   (1–8):   4 colors, 4 filled tubes + 2 empty  = 6 tubes total
 *  - Medium (9–17):  6 colors, 6 filled tubes + 2 empty  = 8 tubes total
 *  - Hard  (18–25):  8 colors, 8 filled tubes + 2 empty  = 10 tubes total
 *
 * Every non-empty tube has exactly 4 segments.
 * Each color appears exactly 4 times across all non-empty tubes (guaranteed solvable).
 * Tubes are arrays of color-name strings ordered bottom → top.
 */

export type Difficulty = 'easy' | 'medium' | 'hard';

export interface Level {
  id: number;
  tubes: string[][];
  difficulty: Difficulty;
  /** Target move count — beat it for 3 stars, within 1.5× for 2 stars */
  maxMoves: number;
}

// ─── Easy Levels 1–8 ──────────────────────────────────────────────────────────
// Colors: red, blue, green, yellow  |  6 tubes (4 filled + 2 empty)

const EASY_LEVELS: Level[] = [
  {
    // Simple 2-block swap: each tube holds 2 pairs that need swapping
    id: 1,
    difficulty: 'easy',
    maxMoves: 6,
    tubes: [
      ['red', 'red', 'blue', 'blue'],
      ['blue', 'blue', 'red', 'red'],
      ['green', 'green', 'yellow', 'yellow'],
      ['yellow', 'yellow', 'green', 'green'],
      [],
      [],
    ],
  },
  {
    // 3+1 block split — one segment acts as a blocker on each tube
    id: 2,
    difficulty: 'easy',
    maxMoves: 8,
    tubes: [
      ['red', 'red', 'red', 'blue'],
      ['blue', 'blue', 'blue', 'red'],
      ['green', 'green', 'green', 'yellow'],
      ['yellow', 'yellow', 'yellow', 'green'],
      [],
      [],
    ],
  },
  {
    // 2-block swap with cross-color pairing
    id: 3,
    difficulty: 'easy',
    maxMoves: 8,
    tubes: [
      ['red', 'red', 'green', 'green'],
      ['green', 'green', 'red', 'red'],
      ['blue', 'blue', 'yellow', 'yellow'],
      ['yellow', 'yellow', 'blue', 'blue'],
      [],
      [],
    ],
  },
  {
    // 3+1 with colors that cross between color groups
    id: 4,
    difficulty: 'easy',
    maxMoves: 10,
    tubes: [
      ['red', 'red', 'red', 'green'],
      ['green', 'green', 'green', 'red'],
      ['yellow', 'blue', 'blue', 'blue'],
      ['blue', 'yellow', 'yellow', 'yellow'],
      [],
      [],
    ],
  },
  {
    // Alternating 1-by-1 — each segment is a different color
    id: 5,
    difficulty: 'easy',
    maxMoves: 14,
    tubes: [
      ['red', 'blue', 'red', 'blue'],
      ['blue', 'red', 'blue', 'red'],
      ['green', 'yellow', 'green', 'yellow'],
      ['yellow', 'green', 'yellow', 'green'],
      [],
      [],
    ],
  },
  {
    // 2+2 cross — each tube holds halves of two different color pairs
    id: 6,
    difficulty: 'easy',
    maxMoves: 14,
    tubes: [
      ['red', 'red', 'yellow', 'yellow'],
      ['yellow', 'yellow', 'red', 'red'],
      ['blue', 'blue', 'green', 'green'],
      ['green', 'green', 'blue', 'blue'],
      [],
      [],
    ],
  },
  {
    // Latin square: each tube has one of each color — maximum mixing
    id: 7,
    difficulty: 'easy',
    maxMoves: 18,
    tubes: [
      ['red', 'blue', 'green', 'yellow'],
      ['yellow', 'red', 'blue', 'green'],
      ['green', 'yellow', 'red', 'blue'],
      ['blue', 'green', 'yellow', 'red'],
      [],
      [],
    ],
  },
  {
    // Latin square variant 2 — different row permutation
    id: 8,
    difficulty: 'easy',
    maxMoves: 20,
    tubes: [
      ['red', 'green', 'yellow', 'blue'],
      ['blue', 'red', 'green', 'yellow'],
      ['yellow', 'blue', 'red', 'green'],
      ['green', 'yellow', 'blue', 'red'],
      [],
      [],
    ],
  },
];

// ─── Medium Levels 9–17 ───────────────────────────────────────────────────────
// Colors: red, blue, green, yellow, purple, orange  |  8 tubes (6 filled + 2 empty)

const MEDIUM_LEVELS: Level[] = [
  {
    // Three independent 2-pair swaps, one per color group
    id: 9,
    difficulty: 'medium',
    maxMoves: 18,
    tubes: [
      ['red', 'red', 'blue', 'blue'],
      ['blue', 'blue', 'red', 'red'],
      ['green', 'green', 'yellow', 'yellow'],
      ['yellow', 'yellow', 'green', 'green'],
      ['purple', 'purple', 'orange', 'orange'],
      ['orange', 'orange', 'purple', 'purple'],
      [],
      [],
    ],
  },
  {
    // Three independent 3+1 splits
    id: 10,
    difficulty: 'medium',
    maxMoves: 24,
    tubes: [
      ['red', 'red', 'red', 'blue'],
      ['blue', 'blue', 'blue', 'red'],
      ['green', 'green', 'green', 'yellow'],
      ['yellow', 'yellow', 'yellow', 'green'],
      ['purple', 'purple', 'purple', 'orange'],
      ['orange', 'orange', 'orange', 'purple'],
      [],
      [],
    ],
  },
  {
    // Cross-color 2-pair — colors from different groups share tubes
    id: 11,
    difficulty: 'medium',
    maxMoves: 24,
    tubes: [
      ['red', 'red', 'purple', 'purple'],
      ['purple', 'purple', 'red', 'red'],
      ['blue', 'blue', 'orange', 'orange'],
      ['orange', 'orange', 'blue', 'blue'],
      ['green', 'green', 'yellow', 'yellow'],
      ['yellow', 'yellow', 'green', 'green'],
      [],
      [],
    ],
  },
  {
    // Alternating pairs across all 6 colors
    id: 12,
    difficulty: 'medium',
    maxMoves: 28,
    tubes: [
      ['red', 'blue', 'red', 'blue'],
      ['green', 'yellow', 'green', 'yellow'],
      ['blue', 'red', 'blue', 'red'],
      ['yellow', 'green', 'yellow', 'green'],
      ['purple', 'orange', 'purple', 'orange'],
      ['orange', 'purple', 'orange', 'purple'],
      [],
      [],
    ],
  },
  {
    // 2-pair with interleaved cross-group colors
    id: 13,
    difficulty: 'medium',
    maxMoves: 28,
    tubes: [
      ['red', 'red', 'orange', 'orange'],
      ['orange', 'orange', 'red', 'red'],
      ['blue', 'blue', 'purple', 'purple'],
      ['purple', 'purple', 'blue', 'blue'],
      ['green', 'green', 'yellow', 'yellow'],
      ['yellow', 'yellow', 'green', 'green'],
      [],
      [],
    ],
  },
  {
    // Each tube has 2 colors from different groups — creates longer chains
    id: 14,
    difficulty: 'medium',
    maxMoves: 32,
    tubes: [
      ['red', 'red', 'green', 'green'],
      ['blue', 'blue', 'yellow', 'yellow'],
      ['green', 'green', 'red', 'red'],
      ['yellow', 'yellow', 'blue', 'blue'],
      ['purple', 'purple', 'orange', 'orange'],
      ['orange', 'orange', 'purple', 'purple'],
      [],
      [],
    ],
  },
  {
    // 3+1 with 6-color cross mixing
    id: 15,
    difficulty: 'medium',
    maxMoves: 32,
    tubes: [
      ['red', 'red', 'red', 'purple'],
      ['purple', 'purple', 'purple', 'red'],
      ['blue', 'blue', 'blue', 'orange'],
      ['orange', 'orange', 'orange', 'blue'],
      ['green', 'green', 'green', 'yellow'],
      ['yellow', 'yellow', 'yellow', 'green'],
      [],
      [],
    ],
  },
  {
    // Full mix: every tube has 4 different colors — maximum medium complexity
    id: 16,
    difficulty: 'medium',
    maxMoves: 36,
    tubes: [
      ['red', 'green', 'blue', 'yellow'],
      ['orange', 'purple', 'red', 'green'],
      ['blue', 'yellow', 'orange', 'purple'],
      ['green', 'red', 'yellow', 'blue'],
      ['purple', 'orange', 'green', 'red'],
      ['yellow', 'blue', 'purple', 'orange'],
      [],
      [],
    ],
  },
  {
    // Full Latin-square mix — hardest medium
    id: 17,
    difficulty: 'medium',
    maxMoves: 38,
    tubes: [
      ['red', 'blue', 'green', 'yellow'],
      ['orange', 'purple', 'red', 'blue'],
      ['green', 'yellow', 'orange', 'purple'],
      ['blue', 'red', 'purple', 'orange'],
      ['yellow', 'green', 'blue', 'red'],
      ['purple', 'orange', 'yellow', 'green'],
      [],
      [],
    ],
  },
];

// ─── Hard Levels 18–25 ────────────────────────────────────────────────────────
// Colors: red, blue, green, yellow, purple, orange, pink, cyan  |  10 tubes (8 filled + 2 empty)

const HARD_LEVELS: Level[] = [
  {
    // Four independent 2-pair swaps
    id: 18,
    difficulty: 'hard',
    maxMoves: 28,
    tubes: [
      ['red', 'red', 'blue', 'blue'],
      ['blue', 'blue', 'red', 'red'],
      ['green', 'green', 'yellow', 'yellow'],
      ['yellow', 'yellow', 'green', 'green'],
      ['purple', 'purple', 'orange', 'orange'],
      ['orange', 'orange', 'purple', 'purple'],
      ['pink', 'pink', 'cyan', 'cyan'],
      ['cyan', 'cyan', 'pink', 'pink'],
      [],
      [],
    ],
  },
  {
    // Four independent 3+1 splits
    id: 19,
    difficulty: 'hard',
    maxMoves: 34,
    tubes: [
      ['red', 'red', 'red', 'blue'],
      ['blue', 'blue', 'blue', 'red'],
      ['green', 'green', 'green', 'yellow'],
      ['yellow', 'yellow', 'yellow', 'green'],
      ['purple', 'purple', 'purple', 'orange'],
      ['orange', 'orange', 'orange', 'purple'],
      ['pink', 'pink', 'pink', 'cyan'],
      ['cyan', 'cyan', 'cyan', 'pink'],
      [],
      [],
    ],
  },
  {
    // Cross-pair: colors from opposite groups share each tube
    id: 20,
    difficulty: 'hard',
    maxMoves: 36,
    tubes: [
      ['red', 'red', 'cyan', 'cyan'],
      ['cyan', 'cyan', 'red', 'red'],
      ['blue', 'blue', 'pink', 'pink'],
      ['pink', 'pink', 'blue', 'blue'],
      ['green', 'green', 'purple', 'purple'],
      ['purple', 'purple', 'green', 'green'],
      ['yellow', 'yellow', 'orange', 'orange'],
      ['orange', 'orange', 'yellow', 'yellow'],
      [],
      [],
    ],
  },
  {
    // Alternating across all 8 colors
    id: 21,
    difficulty: 'hard',
    maxMoves: 42,
    tubes: [
      ['red', 'blue', 'red', 'blue'],
      ['green', 'yellow', 'green', 'yellow'],
      ['blue', 'red', 'blue', 'red'],
      ['yellow', 'green', 'yellow', 'green'],
      ['purple', 'orange', 'purple', 'orange'],
      ['pink', 'cyan', 'pink', 'cyan'],
      ['orange', 'purple', 'orange', 'purple'],
      ['cyan', 'pink', 'cyan', 'pink'],
      [],
      [],
    ],
  },
  {
    // 4-color Latin half-squares across groups
    id: 22,
    difficulty: 'hard',
    maxMoves: 44,
    tubes: [
      ['red', 'green', 'blue', 'yellow'],
      ['yellow', 'blue', 'green', 'red'],
      ['purple', 'orange', 'pink', 'cyan'],
      ['cyan', 'pink', 'orange', 'purple'],
      ['red', 'purple', 'yellow', 'orange'],
      ['green', 'cyan', 'blue', 'pink'],
      ['orange', 'yellow', 'cyan', 'red'],
      ['pink', 'blue', 'purple', 'green'],
      [],
      [],
    ],
  },
  {
    // Deep 8-color mix — each color slice wrapped across tubes
    id: 23,
    difficulty: 'hard',
    maxMoves: 46,
    tubes: [
      ['red', 'purple', 'blue', 'orange'],
      ['green', 'cyan', 'yellow', 'pink'],
      ['blue', 'orange', 'red', 'purple'],
      ['yellow', 'pink', 'green', 'cyan'],
      ['orange', 'blue', 'purple', 'red'],
      ['cyan', 'yellow', 'pink', 'green'],
      ['red', 'orange', 'blue', 'purple'],
      ['green', 'pink', 'cyan', 'yellow'],
      [],
      [],
    ],
  },
  {
    // Rotated Latin square across 8 colors
    id: 24,
    difficulty: 'hard',
    maxMoves: 48,
    tubes: [
      ['red', 'cyan', 'green', 'yellow'],
      ['pink', 'orange', 'blue', 'purple'],
      ['yellow', 'green', 'cyan', 'red'],
      ['purple', 'blue', 'orange', 'pink'],
      ['green', 'red', 'yellow', 'cyan'],
      ['blue', 'pink', 'purple', 'orange'],
      ['cyan', 'yellow', 'red', 'green'],
      ['orange', 'purple', 'pink', 'blue'],
      [],
      [],
    ],
  },
  {
    // Maximum complexity — full 8-color interlocked Latin square
    id: 25,
    difficulty: 'hard',
    maxMoves: 52,
    tubes: [
      ['red', 'orange', 'green', 'cyan'],
      ['yellow', 'blue', 'pink', 'purple'],
      ['purple', 'pink', 'blue', 'yellow'],
      ['cyan', 'green', 'orange', 'red'],
      ['green', 'cyan', 'red', 'orange'],
      ['blue', 'yellow', 'purple', 'pink'],
      ['orange', 'red', 'cyan', 'green'],
      ['pink', 'purple', 'yellow', 'blue'],
      [],
      [],
    ],
  },
];

// ─── Combined export ──────────────────────────────────────────────────────────

const LEVELS: Level[] = [...EASY_LEVELS, ...MEDIUM_LEVELS, ...HARD_LEVELS];

export function getLevel(id: number): Level | undefined {
  return LEVELS.find(l => l.id === id);
}

export function getLevelsByDifficulty(difficulty: Difficulty): Level[] {
  return LEVELS.filter(l => l.difficulty === difficulty);
}

export function getTotalLevels(): number {
  return LEVELS.length;
}

export default LEVELS;
