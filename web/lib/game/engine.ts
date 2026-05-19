import { getLevelConfig } from "./levels";
import type {
  Coord,
  GameState,
  LevelConfig,
  Orientation,
  Ship,
  ShotResult,
} from "./types";
import { coordKey } from "./types";

function emptyGrid(size: number): boolean[][] {
  return Array.from({ length: size }, () => Array(size).fill(false));
}

function inBounds(size: number, row: number, col: number): boolean {
  return row >= 0 && row < size && col >= 0 && col < size;
}

function getShipCells(
  row: number,
  col: number,
  length: number,
  orientation: Orientation,
): Coord[] {
  const cells: Coord[] = [];
  for (let i = 0; i < length; i++) {
    cells.push(
      orientation === "horizontal"
        ? { row, col: col + i }
        : { row: row + i, col },
    );
  }
  return cells;
}

function canPlaceShip(
  grid: boolean[][],
  size: number,
  cells: Coord[],
): boolean {
  for (const { row, col } of cells) {
    if (!inBounds(size, row, col) || grid[row][col]) return false;
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        const nr = row + dr;
        const nc = col + dc;
        if (inBounds(size, nr, nc) && grid[nr][nc]) return false;
      }
    }
  }
  return true;
}

function placeOnGrid(grid: boolean[][], cells: Coord[]): void {
  for (const { row, col } of cells) {
    grid[row][col] = true;
  }
}

export function createShip(
  id: string,
  name: string,
  length: number,
  cells: Coord[],
): Ship {
  return { id, name, length, cells, hits: 0 };
}

export function randomFleet(
  size: number,
  lengths: number[],
  names: string[],
  tightSpacing = false,
): Ship[] {
  const grid = emptyGrid(size);
  const ships: Ship[] = [];
  const maxAttempts = 500;

  for (let i = 0; i < lengths.length; i++) {
    let placed = false;
    for (let attempt = 0; attempt < maxAttempts && !placed; attempt++) {
      const orientation: Orientation =
        Math.random() < 0.5 ? "horizontal" : "vertical";
      const row = Math.floor(Math.random() * size);
      const col = Math.floor(Math.random() * size);
      const cells = getShipCells(row, col, lengths[i], orientation);

      const valid = tightSpacing
        ? cells.every((c) => inBounds(size, c.row, c.col) && !grid[c.row][c.col])
        : canPlaceShip(grid, size, cells);

      if (valid) {
        placeOnGrid(grid, cells);
        ships.push(
          createShip(`ship-${i}`, names[i] ?? `Unit ${i + 1}`, lengths[i], cells),
        );
        placed = true;
      }
    }
    if (!placed) {
      return randomFleet(size, lengths, names, tightSpacing);
    }
  }
  return ships;
}

export function createInitialState(levelId: number): GameState {
  const config = getLevelConfig(levelId);
  const playerShips = config.autoPlacePlayer
    ? randomFleet(config.gridSize, config.shipLengths, config.shipNames)
    : [];
  const playerGrid = emptyGrid(config.gridSize);
  for (const ship of playerShips) {
    placeOnGrid(playerGrid, ship.cells);
  }

  const tightSpacing = config.id === 5;
  const cpuShips = randomFleet(
    config.gridSize,
    config.shipLengths,
    config.shipNames,
    tightSpacing,
  );

  return {
    level: levelId,
    config,
    phase: config.autoPlacePlayer ? "placement" : "placement",
    gridSize: config.gridSize,
    playerShips,
    cpuShips,
    playerShots: {},
    cpuShots: {},
    playerGrid,
    turn: config.playerGoesFirst ? "player" : "cpu",
    message: config.autoPlacePlayer
      ? "Fleet auto-deployed. Launch battle!"
      : "Deploy your fleet or tap Auto-deploy",
    sonarChargesLeft: config.sonarCharges,
    pendingPlacement: null,
    lastCpuShot: null,
    cpuHuntQueue: [],
  };
}

export function allShipsPlaced(state: GameState): boolean {
  return state.playerShips.length === state.config.shipLengths.length;
}

export function autoPlacePlayerFleet(state: GameState): GameState {
  const ships = randomFleet(
    state.gridSize,
    state.config.shipLengths,
    state.config.shipNames,
  );
  const playerGrid = emptyGrid(state.gridSize);
  for (const ship of ships) {
    placeOnGrid(playerGrid, ship.cells);
  }
  return {
    ...state,
    playerShips: ships,
    playerGrid,
    message: "Fleet deployed. Launch battle!",
  };
}

export function startBattle(state: GameState): GameState {
  if (!allShipsPlaced(state)) {
    return { ...state, message: "Place all ships before battle." };
  }
  return {
    ...state,
    phase: "battle",
    message: state.config.playerGoesFirst
      ? "Swipe enemy sector to fire!"
      : "Enemy strikes first…",
    turn: state.config.playerGoesFirst ? "player" : "cpu",
  };
}

function findShipAt(ships: Ship[], row: number, col: number): Ship | undefined {
  return ships.find((s) =>
    s.cells.some((c) => c.row === row && c.col === col),
  );
}

function registerHit(ships: Ship[], row: number, col: number): {
  result: ShotResult;
  ships: Ship[];
  shipName?: string;
} {
  const updated = ships.map((s) => ({ ...s, cells: [...s.cells] }));
  const ship = findShipAt(updated, row, col);
  if (!ship) return { result: "miss", ships: updated };

  ship.hits += 1;
  const sunk = ship.hits >= ship.length;
  return {
    result: sunk ? "sunk" : "hit",
    ships: updated,
    shipName: ship.name,
  };
}

function allSunk(ships: Ship[]): boolean {
  return ships.length > 0 && ships.every((s) => s.hits >= s.length);
}

export function playerFire(
  state: GameState,
  row: number,
  col: number,
): GameState {
  if (state.phase !== "battle" || state.turn !== "player") return state;
  const key = coordKey(row, col);
  if (state.playerShots[key]) {
    return { ...state, message: "Already targeted." };
  }

  const { result, ships: cpuShips, shipName } = registerHit(
    state.cpuShips,
    row,
    col,
  );
  const playerShots = { ...state.playerShots, [key]: result };

  if (allSunk(cpuShips)) {
    return {
      ...state,
      cpuShips,
      playerShots,
      phase: "won",
      message: "Sector cleared!",
    };
  }

  const hitMsg =
    result === "miss"
      ? "Miss — splash down."
      : result === "hit"
        ? "Direct hit!"
        : `${shipName ?? "Vessel"} destroyed!`;

  return {
    ...state,
    cpuShips,
    playerShots,
    turn: "cpu",
    message: hitMsg,
  };
}

export function cpuFire(state: GameState, target: Coord): GameState {
  if (state.phase !== "battle") return state;
  const { row, col } = target;
  const key = coordKey(row, col);
  if (state.cpuShots[key]) return state;

  const { result, ships: playerShips, shipName } = registerHit(
    state.playerShips,
    row,
    col,
  );
  const cpuShots = { ...state.cpuShots, [key]: result };

  if (allSunk(playerShips)) {
    return {
      ...state,
      playerShips,
      cpuShots,
      phase: "lost",
      lastCpuShot: { row, col },
      message: "Your fleet is lost. Retry sector.",
    };
  }

  const hitMsg =
    result === "miss"
      ? "Enemy missed your grid."
      : result === "hit"
        ? "Enemy hit your vessel!"
        : `Enemy sank your ${shipName ?? "ship"}!`;

  let cpuHuntQueue = [...state.cpuHuntQueue];
  if (result === "hit" || result === "sunk") {
    const adj = [
      { row: row - 1, col },
      { row: row + 1, col },
      { row, col: col - 1 },
      { row, col: col + 1 },
    ].filter(
      (c) =>
        inBounds(state.gridSize, c.row, c.col) &&
        !state.cpuShots[coordKey(c.row, c.col)],
    );
    cpuHuntQueue = [...cpuHuntQueue, ...adj];
  }

  return {
    ...state,
    playerShips,
    cpuShots,
    lastCpuShot: { row, col },
    cpuHuntQueue,
    turn: "player",
    message: hitMsg,
  };
}

export function applySonar(
  state: GameState,
  isRow: boolean,
  index: number,
): GameState {
  if (state.sonarChargesLeft <= 0) {
    return { ...state, message: "No sonar charges left." };
  }
  if (state.phase !== "battle" || state.turn !== "player") return state;

  const lineCells: Coord[] = [];
  for (let i = 0; i < state.gridSize; i++) {
    lineCells.push(isRow ? { row: index, col: i } : { row: i, col: index });
  }

  const unshot = lineCells.filter(
    (c) => !state.playerShots[coordKey(c.row, c.col)],
  );
  if (unshot.length === 0) {
    return { ...state, message: "Line fully scanned already." };
  }

  const hasShip = lineCells.some((c) =>
    state.cpuShips.some((s) =>
      s.cells.some((sc) => sc.row === c.row && sc.col === c.col && s.hits < s.length),
    ),
  );

  const msg = hasShip
    ? `Sonar ping: hostile signal on ${isRow ? "row" : "col"} ${index + 1}!`
    : `Sonar ping: no active vessels on ${isRow ? "row" : "col"} ${index + 1}.`;

  return {
    ...state,
    sonarChargesLeft: state.sonarChargesLeft - 1,
    message: msg,
  };
}

export function advanceToNextLevel(state: GameState): GameState {
  const nextLevel = Math.min(5, state.level + 1);
  return createInitialState(nextLevel);
}

export function retryLevel(state: GameState): GameState {
  return createInitialState(state.level);
}
