const STORAGE_KEY = "cyber-battleship-progress";

export interface ProgressData {
  highestUnlockedLevel: number;
  lastPlayedLevel: number;
}

const DEFAULT_PROGRESS: ProgressData = {
  highestUnlockedLevel: 1,
  lastPlayedLevel: 1,
};

export function loadProgress(): ProgressData {
  if (typeof window === "undefined") return DEFAULT_PROGRESS;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as ProgressData;
    return {
      highestUnlockedLevel: Math.max(1, Math.min(5, parsed.highestUnlockedLevel ?? 1)),
      lastPlayedLevel: Math.max(1, Math.min(5, parsed.lastPlayedLevel ?? 1)),
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export function saveProgress(data: ProgressData): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

export function unlockNextLevel(completedLevel: number): ProgressData {
  const current = loadProgress();
  const nextUnlock = Math.min(5, completedLevel + 1);
  const updated: ProgressData = {
    highestUnlockedLevel: Math.max(current.highestUnlockedLevel, nextUnlock),
    lastPlayedLevel: nextUnlock,
  };
  saveProgress(updated);
  return updated;
}

export function setLastPlayedLevel(level: number): void {
  const current = loadProgress();
  saveProgress({ ...current, lastPlayedLevel: level });
}
