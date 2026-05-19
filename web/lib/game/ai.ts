import type { Coord, GameState, LevelConfig } from "./types";
import { coordKey } from "./types";

function inBounds(size: number, row: number, col: number): boolean {
  return row >= 0 && row < size && col >= 0 && col < size;
}

function unshotCells(state: GameState): Coord[] {
  const cells: Coord[] = [];
  for (let row = 0; row < state.gridSize; row++) {
    for (let col = 0; col < state.gridSize; col++) {
      if (!state.cpuShots[coordKey(row, col)]) {
        cells.push({ row, col });
      }
    }
  }
  return cells;
}

function pickRandom(cells: Coord[]): Coord {
  return cells[Math.floor(Math.random() * cells.length)];
}

function huntTarget(state: GameState): Coord | null {
  for (const c of state.cpuHuntQueue) {
    const key = coordKey(c.row, c.col);
    if (!state.cpuShots[key] && inBounds(state.gridSize, c.row, c.col)) {
      return c;
    }
  }
  return null;
}

function checkerboardBias(cells: Coord[]): Coord[] {
  const biased = cells.filter((c) => (c.row + c.col) % 2 === 0);
  return biased.length > 0 ? biased : cells;
}

function buildProbabilityGrid(state: GameState): number[][] {
  const size = state.gridSize;
  const probs = Array.from({ length: size }, () => Array(size).fill(0));

  const lengths = state.playerShips
    .filter((s) => s.hits < s.length)
    .map((s) => s.length - s.hits);

  if (lengths.length === 0) {
    return probs;
  }

  for (let row = 0; row < size; row++) {
    for (let col = 0; col < size; col++) {
      if (state.cpuShots[coordKey(row, col)]) continue;

      for (const len of lengths) {
        for (const orientation of ["horizontal", "vertical"] as const) {
          for (let i = 0; i < len; i++) {
            const startRow = orientation === "horizontal" ? row : row - i;
            const startCol = orientation === "horizontal" ? col - i : col;
            const cells: Coord[] = [];
            let valid = true;

            for (let j = 0; j < len; j++) {
              const r =
                orientation === "horizontal" ? startRow : startRow + j;
              const c =
                orientation === "horizontal" ? startCol + j : startCol;
              if (!inBounds(size, r, c)) {
                valid = false;
                break;
              }
              const key = coordKey(r, c);
              const shot = state.cpuShots[key];
              if (shot === "miss") {
                valid = false;
                break;
              }
              cells.push({ row: r, col: c });
            }

            if (valid && cells.some((c) => c.row === row && c.col === col)) {
              probs[row][col] += 1;
            }
          }
        }
      }
    }
  }

  return probs;
}

function probabilityTarget(state: GameState): Coord {
  const hunt = huntTarget(state);
  if (hunt) return hunt;

  const probs = buildProbabilityGrid(state);
  let max = 0;
  const candidates: Coord[] = [];

  for (let row = 0; row < state.gridSize; row++) {
    for (let col = 0; col < state.gridSize; col++) {
      if (state.cpuShots[coordKey(row, col)]) continue;
      const p = probs[row][col];
      if (p > max) {
        max = p;
        candidates.length = 0;
        candidates.push({ row, col });
      } else if (p === max && p > 0) {
        candidates.push({ row, col });
      }
    }
  }

  if (candidates.length > 0) return pickRandom(candidates);
  return pickRandom(unshotCells(state));
}

export function pickCpuShot(state: GameState, config: LevelConfig): Coord {
  const available = unshotCells(state);
  if (available.length === 0) return { row: 0, col: 0 };

  const hunt = huntTarget(state);
  if (hunt && config.aiTier !== "random") return hunt;

  switch (config.aiTier) {
    case "random":
      return pickRandom(available);
    case "hunt":
      return hunt ?? pickRandom(available);
    case "hunt_bias": {
      const pool = hunt ? [hunt] : checkerboardBias(available);
      return pickRandom(pool);
    }
    case "probability":
    case "probability_full":
      return probabilityTarget(state);
    default:
      return pickRandom(available);
  }
}
