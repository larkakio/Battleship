"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { pickCpuShot } from "@/lib/game/ai";
import {
  advanceToNextLevel,
  applySonar,
  autoPlacePlayerFleet,
  cpuFire,
  createInitialState,
  playerFire,
  retryLevel,
  startBattle,
} from "@/lib/game/engine";
import type { GameState } from "@/lib/game/types";
import { unlockNextLevel, setLastPlayedLevel } from "@/lib/game/storage";
import { Hud } from "./Hud";
import { LevelCompleteModal } from "./LevelCompleteModal";
import { SwipeGrid } from "./SwipeGrid";

type GameShellProps = {
  initialLevel: number;
};

export function GameShell({ initialLevel }: GameShellProps) {
  const [state, setState] = useState<GameState | null>(null);
  const [animating, setAnimating] = useState(false);

  useEffect(() => {
    setState(createInitialState(initialLevel));
    setLastPlayedLevel(initialLevel);
  }, [initialLevel]);

  useEffect(() => {
    if (!state || animating) return;
    if (state.phase !== "battle" || state.turn !== "cpu") return;

    setAnimating(true);
    const timer = setTimeout(() => {
      setState((s) => {
        if (!s || s.phase !== "battle" || s.turn !== "cpu") return s;
        const target = pickCpuShot(s, s.config);
        return cpuFire(s, target);
      });
      setAnimating(false);
    }, 650);

    return () => clearTimeout(timer);
  }, [state?.phase, state?.turn, state?.level, animating]);

  const handleFire = useCallback(
    (row: number, col: number) => {
      if (!state || animating) return;
      if (state.phase !== "battle" || state.turn !== "player") return;

      setAnimating(true);
      const next = playerFire(state, row, col);
      setState(next);
      setTimeout(() => setAnimating(false), 400);
    },
    [state, animating],
  );

  const handleSonar = useCallback(
    (isRow: boolean, index: number) => {
      if (!state || animating) return;
      setState(applySonar(state, isRow, index));
    },
    [state, animating],
  );

  if (!state) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center font-mono text-cyan-300">
        Initializing sector…
      </div>
    );
  }

  const showModal = state.phase === "won" || state.phase === "lost";
  const battleActive = state.phase === "battle";
  const inputDisabled =
    animating || !battleActive || state.turn !== "player";

  return (
    <div className="mobile-shell mx-auto w-full pb-8 pt-2">
      <div className="mb-3 flex items-center justify-between">
        <Link href="/" className="font-mono text-xs text-cyan-400/70 hover:text-cyan-300">
          ← Command
        </Link>
      </div>

      <Hud state={state} />

      {state.phase === "placement" && (
        <div className="mb-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setState(autoPlacePlayerFleet(state))}
            className="neon-btn flex-1 py-2 text-xs"
          >
            Auto-deploy fleet
          </button>
          <button
            type="button"
            onClick={() => setState(startBattle(state))}
            className="neon-btn-outline flex-1 py-2 text-xs"
            disabled={state.playerShips.length !== state.config.shipLengths.length}
          >
            Launch battle
          </button>
        </div>
      )}

      <div className="space-y-5 sm:space-y-6">
        <section className={`holo-board w-full ${battleActive ? "opacity-60" : "holo-active"}`}>
          <p className="mb-2 font-mono text-xs tracking-widest text-cyan-400/60 sm:text-sm">
            YOUR GRID
          </p>
          <SwipeGrid
            state={state}
            isEnemy={false}
            showShips
            disabled={battleActive}
          />
        </section>

        <section className={`holo-board w-full ${battleActive ? "holo-active" : ""}`}>
          <p className="mb-2 font-mono text-xs tracking-widest text-[#ff00aa]/80 sm:text-sm">
            ENEMY SECTOR — swipe or tap to fire
          </p>
          <SwipeGrid
            state={state}
            isEnemy
            disabled={inputDisabled}
            onFire={handleFire}
            onSonarSwipe={handleSonar}
          />
        </section>
      </div>

      {showModal && (
        <LevelCompleteModal
          level={state.level}
          isWin={state.phase === "won"}
          onContinue={() => {
            unlockNextLevel(state.level);
            setState(advanceToNextLevel(state));
          }}
          onRetry={() => setState(retryLevel(state))}
          onHome={() => {
            window.location.href = "/";
          }}
        />
      )}
    </div>
  );
}
