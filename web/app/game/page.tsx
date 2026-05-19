"use client";

import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { GameShell } from "@/components/game/GameShell";

function GamePageInner() {
  const params = useSearchParams();
  const level = Math.min(5, Math.max(1, Number(params.get("level")) || 1));
  return <GameShell initialLevel={level} />;
}

export default function GamePage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-dvh items-center justify-center font-mono text-cyan-300">
          Loading sector…
        </div>
      }
    >
      <GamePageInner />
    </Suspense>
  );
}
