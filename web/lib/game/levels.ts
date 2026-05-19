import type { LevelConfig } from "./types";

export const LEVELS: LevelConfig[] = [
  {
    id: 1,
    name: "Training Sector",
    gridSize: 6,
    shipLengths: [3, 2, 2],
    shipNames: ["Cruiser", "Scout", "Scout"],
    sonarCharges: 0,
    playerGoesFirst: true,
    aiTier: "random",
    autoPlacePlayer: true,
  },
  {
    id: 2,
    name: "Perimeter",
    gridSize: 8,
    shipLengths: [4, 3, 3, 2],
    shipNames: ["Battleship", "Cruiser", "Cruiser", "Scout"],
    sonarCharges: 0,
    playerGoesFirst: true,
    aiTier: "hunt",
    autoPlacePlayer: false,
  },
  {
    id: 3,
    name: "Deep Scan",
    gridSize: 8,
    shipLengths: [5, 4, 3, 3, 2],
    shipNames: ["Carrier", "Battleship", "Cruiser", "Sub", "Scout"],
    sonarCharges: 1,
    playerGoesFirst: true,
    aiTier: "hunt_bias",
    autoPlacePlayer: false,
  },
  {
    id: 4,
    name: "Blackout",
    gridSize: 10,
    shipLengths: [5, 4, 3, 3, 2],
    shipNames: ["Carrier", "Battleship", "Cruiser", "Submarine", "Destroyer"],
    sonarCharges: 2,
    playerGoesFirst: false,
    aiTier: "probability",
    autoPlacePlayer: false,
  },
  {
    id: 5,
    name: "Omega Grid",
    gridSize: 10,
    shipLengths: [5, 4, 3, 3, 2],
    shipNames: ["Carrier", "Battleship", "Cruiser", "Submarine", "Destroyer"],
    sonarCharges: 2,
    playerGoesFirst: false,
    aiTier: "probability_full",
    autoPlacePlayer: false,
  },
];

export function getLevelConfig(levelId: number): LevelConfig {
  const config = LEVELS.find((l) => l.id === levelId);
  if (!config) return LEVELS[0];
  return config;
}
