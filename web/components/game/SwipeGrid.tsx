"use client";

import { useCallback, useRef, useState } from "react";
import { useElementWidth } from "@/lib/hooks/useElementWidth";
import type { GameState, ShotResult } from "@/lib/game/types";
import { coordKey } from "@/lib/game/types";
import { Cell } from "./Cell";

const GAP_PX = 3;

type SwipeGridProps = {
  state: GameState;
  isEnemy: boolean;
  disabled?: boolean;
  showShips?: boolean;
  onFire?: (row: number, col: number) => void;
  onSonarSwipe?: (isRow: boolean, index: number) => void;
};

export function SwipeGrid({
  state,
  isEnemy,
  disabled,
  showShips,
  onFire,
  onSonarSwipe,
}: SwipeGridProps) {
  const { ref: containerRef, width: containerWidth } =
    useElementWidth<HTMLDivElement>();
  const [lockCell, setLockCell] = useState<{ row: number; col: number } | null>(
    null,
  );
  const swipeStart = useRef<{
    x: number;
    y: number;
    row: number;
    col: number;
  } | null>(null);
  const [trail, setTrail] = useState<{
    x1: number;
    y1: number;
    x2: number;
    y2: number;
  } | null>(null);

  const gridSize = state.gridSize;
  const gaps = GAP_PX * (gridSize - 1);
  const rawCell =
    containerWidth > 0
      ? Math.floor((containerWidth - gaps) / gridSize)
      : 48;
  const cellPx = Math.min(72, Math.max(40, rawCell));
  const gridSpanPx = cellPx * gridSize + gaps;

  const shots = isEnemy ? state.playerShots : state.cpuShots;

  const getShipAt = useCallback(
    (row: number, col: number) => {
      const ships = isEnemy ? state.cpuShips : state.playerShips;
      return ships.some((s) =>
        s.cells.some((c) => c.row === row && c.col === col),
      );
    },
    [isEnemy, state.cpuShips, state.playerShips],
  );

  function cellFromPoint(
    clientX: number,
    clientY: number,
  ): { row: number; col: number } | null {
    const el = document.elementFromPoint(clientX, clientY);
    if (!el) return null;
    const btn = el.closest("[data-row]");
    if (!btn) return null;
    const row = Number(btn.getAttribute("data-row"));
    const col = Number(btn.getAttribute("data-col"));
    if (Number.isNaN(row) || Number.isNaN(col)) return null;
    return { row, col };
  }

  function resetSwipe() {
    swipeStart.current = null;
    setLockCell(null);
    setTrail(null);
  }

  function handleGridPointerDown(e: React.PointerEvent) {
    if (disabled || !isEnemy) return;
    const cell = cellFromPoint(e.clientX, e.clientY);
    if (!cell) return;
    setLockCell(cell);
    swipeStart.current = {
      x: e.clientX,
      y: e.clientY,
      row: cell.row,
      col: cell.col,
    };
    setTrail(null);
  }

  function handleGridPointerMove(e: React.PointerEvent) {
    if (!swipeStart.current || disabled || !isEnemy) return;
    setTrail({
      x1: swipeStart.current.x,
      y1: swipeStart.current.y,
      x2: e.clientX,
      y2: e.clientY,
    });
    const cell = cellFromPoint(e.clientX, e.clientY);
    if (cell) setLockCell(cell);
  }

  function handleGridPointerUp(e: React.PointerEvent) {
    if (!isEnemy || disabled) return;

    const endCell = cellFromPoint(e.clientX, e.clientY) ?? lockCell;
    const start = swipeStart.current;

    if (start && onSonarSwipe && state.sonarChargesLeft > 0) {
      const dx = e.clientX - start.x;
      const dy = e.clientY - start.y;
      const dist = Math.hypot(dx, dy);
      if (dist > 40) {
        const isRow = Math.abs(dx) > Math.abs(dy);
        if (dist >= gridSpanPx * 0.5) {
          onSonarSwipe(isRow, isRow ? start.row : start.col);
          resetSwipe();
          return;
        }
      }
    }

    if (endCell && onFire) {
      onFire(endCell.row, endCell.col);
    }

    resetSwipe();
  }

  return (
    <div ref={containerRef} className="w-full">
      {trail && (
        <svg className="pointer-events-none fixed inset-0 z-50 h-full w-full">
          <line
            x1={trail.x1}
            y1={trail.y1}
            x2={trail.x2}
            y2={trail.y2}
            stroke="#00f5ff"
            strokeWidth={2}
            strokeDasharray="4 4"
            className="opacity-80"
          />
        </svg>
      )}
      <div
        className="mx-auto grid touch-none"
        style={{
          width: "100%",
          maxWidth: gridSpanPx,
          gap: GAP_PX,
          gridTemplateColumns: `repeat(${gridSize}, minmax(0, 1fr))`,
        }}
        onPointerDown={handleGridPointerDown}
        onPointerMove={handleGridPointerMove}
        onPointerUp={handleGridPointerUp}
        onPointerCancel={resetSwipe}
      >
        {Array.from({ length: gridSize * gridSize }).map((_, i) => {
          const row = Math.floor(i / gridSize);
          const col = i % gridSize;
          const key = coordKey(row, col);
          const shot = shots[key] as ShotResult | undefined;
          const hasShip = getShipAt(row, col);

          return (
            <Cell
              key={key}
              row={row}
              col={col}
              isEnemy={isEnemy}
              shot={shot}
              hasShip={hasShip}
              showShip={showShips || (!isEnemy && state.phase !== "battle")}
              isTargetLock={lockCell?.row === row && lockCell?.col === col}
              disabled={disabled || (!isEnemy && state.phase === "battle")}
            />
          );
        })}
      </div>
    </div>
  );
}
