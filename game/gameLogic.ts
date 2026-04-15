// Core game logic for Water Sort Puzzle

export const TUBE_CAPACITY = 4;

export type Tube = string[];

/**
 * Returns the top color of a tube
 */
export function getTopColor(tube: Tube): string | null {
  if (tube.length === 0) return null;
  return tube[tube.length - 1];
}

/**
 * Returns the number of consecutive colors at the top of a tube
 */
export function getTopCount(tube: Tube): number {
  if (tube.length === 0) return 0;
  
  const topColor = getTopColor(tube);
  let count = 0;
  
  // Iterate from top to bottom
  for (let i = tube.length - 1; i >= 0; i--) {
    if (tube[i] === topColor) {
      count++;
    } else {
      break;
    }
  }
  
  return count;
}

/**
 * Checks if water can be poured from one tube to another
 * Rules:
 * 1. fromTube is not empty
 * 2. toTube is not full
 * 3. toTube is empty OR top colors match
 */
export function canPour(fromTube: Tube, toTube: Tube): boolean {
  if (fromTube.length === 0) return false;
  if (toTube.length === TUBE_CAPACITY) return false;
  
  if (toTube.length === 0) return true;
  
  return getTopColor(fromTube) === getTopColor(toTube);
}

/**
 * Calculates exactly how much water of which color will be transferred
 * without actually mutating state. Essential for UI animation orchestration.
 */
export function getPourDetails(fromTube: Tube, toTube: Tube): { color: string, count: number } | null {
  if (!canPour(fromTube, toTube)) return null;
  const color = getTopColor(fromTube);
  if (!color) return null;
  
  const blocksAvailable = getTopCount(fromTube);
  const spaceAvailable = TUBE_CAPACITY - toTube.length;
  const count = Math.min(blocksAvailable, spaceAvailable);
  
  return { color, count };
}

/**
 * Pours water from one tube to another and returns a new state.
 * Transfers all valid blocks of matching color from the top, up to destination's capacity.
 * If move is invalid, returns the original tubes array.
 */
export function pourWater(tubes: Tube[], fromIndex: number, toIndex: number): Tube[] {
  const fromTube = tubes[fromIndex];
  const toTube = tubes[toIndex];
  
  if (!canPour(fromTube, toTube)) {
    return tubes;
  }

  const topColor = getTopColor(fromTube);
  if (!topColor) return tubes;
  
  // Calculate how many blocks can actually be poured
  const blocksAvailable = getTopCount(fromTube);
  const spaceAvailable = TUBE_CAPACITY - toTube.length;
  const amountToPour = Math.min(blocksAvailable, spaceAvailable);
  
  // Clone the tubes state to ensure pure function / no side effects
  const newTubes = tubes.map(tube => [...tube]);
  
  // Perform the transfer
  for (let i = 0; i < amountToPour; i++) {
    newTubes[fromIndex].pop();
    newTubes[toIndex].push(topColor);
  }
  
  return newTubes;
}

/**
 * Checks if the game is won.
 * The game is won when every tube is either completely empty or entirely full of the same color.
 */
export function isWon(tubes: Tube[]): boolean {
  return tubes.every(tube => {
    // Empty tube is valid
    if (tube.length === 0) return true;
    
    // Partially filled tube is invalid
    if (tube.length !== TUBE_CAPACITY) return false;
    
    // Check if all elements match the first element
    const firstColor = tube[0];
    return tube.every(color => color === firstColor);
  });
}

export type GameHistory = Tube[][];

/**
 * Reverts to the previous state using the history array.
 * Returns the previous state (if it exists) and the mutated history array.
 * 
 * Note: Assumes `history` represents past states (excluding the active current state).
 */
export function undoMove(history: GameHistory): { previousState: Tube[] | null; newHistory: GameHistory } {
  if (history.length === 0) {
    return { previousState: null, newHistory: [] };
  }
  
  // Clone history for immutability
  const newHistory = [...history];
  const previousState = newHistory.pop() || null;
  
  return {
    previousState,
    newHistory
  };
}
