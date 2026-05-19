"use client";

import type { GameState } from "@/lib/game/types";

type HudProps = {
  state: GameState;
};

export function Hud({ state }: HudProps) {
  return (
    <div className="mb-3 space-y-1">
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-display text-base tracking-widest text-cyan-300 sm:text-lg">
          LVL {state.level} — {state.config.name.toUpperCase()}
        </h2>
        <span className="shrink-0 font-mono text-xs text-[#ff00aa]">
          {state.phase === "battle"
            ? state.turn === "player"
              ? "YOUR TURN"
              : "CPU TURN"
            : state.phase.toUpperCase()}
        </span>
      </div>
      <p className="font-mono text-sm text-cyan-200/70">{state.message}</p>
      {state.sonarChargesLeft > 0 && state.phase === "battle" && (
        <p className="font-mono text-xs text-lime-300">
          Sonar: {state.sonarChargesLeft} — swipe a full row/column on enemy grid
        </p>
      )}
    </div>
  );
}
