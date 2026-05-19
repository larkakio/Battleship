"use client";

import type { ShotResult } from "@/lib/game/types";

type CellProps = {
  row: number;
  col: number;
  label?: string;
  isEnemy?: boolean;
  shot?: ShotResult;
  hasShip?: boolean;
  showShip?: boolean;
  isTargetLock?: boolean;
  disabled?: boolean;
};

export function Cell({
  row,
  col,
  label,
  isEnemy,
  shot,
  hasShip,
  showShip,
  isTargetLock,
  disabled,
}: CellProps) {
  const stateClass = shot
    ? shot === "miss"
      ? "cell-miss"
      : shot === "hit"
        ? "cell-hit"
        : "cell-sunk"
    : isTargetLock
      ? "cell-lock"
      : showShip && hasShip
        ? "cell-ship"
        : "cell-water";

  return (
    <button
      type="button"
      data-row={row}
      data-col={col}
      disabled={disabled}
      aria-label={label ?? `Cell ${row + 1} ${col + 1}`}
      className={`cell-bracket relative aspect-square w-full min-h-0 touch-none ${stateClass}`}
    >
      {isEnemy && shot === "miss" && (
        <span className="absolute inset-0 flex items-center justify-center text-[clamp(8px,2.5vw,14px)] text-cyan-400/50">
          ○
        </span>
      )}
      {isEnemy && (shot === "hit" || shot === "sunk") && (
        <span className="absolute inset-0 flex items-center justify-center text-[clamp(10px,3vw,16px)] text-[#ff00aa] animate-pulse">
          ✦
        </span>
      )}
    </button>
  );
}
