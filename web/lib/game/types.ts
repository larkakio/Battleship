export type Coord = { row: number; col: number };

export type Orientation = "horizontal" | "vertical";

export type Phase = "placement" | "battle" | "won" | "lost";

export type Turn = "player" | "cpu";

export type ShotResult = "miss" | "hit" | "sunk";

export interface Ship {
  id: string;
  name: string;
  length: number;
  cells: Coord[];
  hits: number;
}

export interface LevelConfig {
  id: number;
  name: string;
  gridSize: number;
  shipLengths: number[];
  shipNames: string[];
  sonarCharges: number;
  playerGoesFirst: boolean;
  aiTier: "random" | "hunt" | "hunt_bias" | "probability" | "probability_full";
  autoPlacePlayer: boolean;
}

export interface GameState {
  level: number;
  config: LevelConfig;
  phase: Phase;
  gridSize: number;
  playerShips: Ship[];
  cpuShips: Ship[];
  /** Player shots on enemy grid — key "row,col" */
  playerShots: Record<string, ShotResult>;
  /** CPU shots on player grid */
  cpuShots: Record<string, ShotResult>;
  /** Player own grid ship occupancy */
  playerGrid: boolean[][];
  turn: Turn;
  message: string;
  sonarChargesLeft: number;
  pendingPlacement: { shipIndex: number; orientation: Orientation } | null;
  lastCpuShot: Coord | null;
  cpuHuntQueue: Coord[];
}

export function coordKey(row: number, col: number): string {
  return `${row},${col}`;
}

export function parseCoordKey(key: string): Coord {
  const [row, col] = key.split(",").map(Number);
  return { row, col };
}
