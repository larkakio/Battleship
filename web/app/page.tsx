"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { CheckInPanel } from "@/components/CheckInPanel";
import { WalletBar } from "@/components/WalletBar";
import { LEVELS } from "@/lib/game/levels";
import { loadProgress } from "@/lib/game/storage";

export default function HomePage() {
  const [progress, setProgress] = useState({ highestUnlockedLevel: 1, lastPlayedLevel: 1 });

  useEffect(() => {
    setProgress(loadProgress());
  }, []);

  return (
    <div className="mobile-shell mx-auto flex min-h-dvh w-full flex-col pb-10 pt-6">
      <header className="mb-8 flex items-start justify-between gap-3">
        <div>
          <p className="font-mono text-[10px] tracking-[0.3em] text-[#ff00aa]">
            BASE SECTOR COMMAND
          </p>
          <h1 className="font-display mt-1 text-3xl font-black tracking-wider text-cyan-300 neon-text-lime">
            CYBER
            <br />
            BATTLESHIP
          </h1>
        </div>
        <WalletBar />
      </header>

      <main className="flex-1 space-y-6 overflow-y-auto">
        <section className="neon-panel p-5">
          <p className="mb-4 font-mono text-xs leading-relaxed text-cyan-200/70">
            Swipe the enemy grid to launch strikes. Clear five sectors. Connect
            your wallet for daily on-chain check-in on Base — gas only.
          </p>
          <Link
            href={`/game?level=${progress.lastPlayedLevel}`}
            className="neon-btn block w-full py-4 text-center text-sm"
          >
            Deploy — Level {progress.lastPlayedLevel}
          </Link>
        </section>

        <section className="neon-panel p-4">
          <h2 className="font-display mb-3 text-xs tracking-widest text-cyan-300">
            SECTORS
          </h2>
          <ul className="space-y-2">
            {LEVELS.map((lvl) => {
              const locked = lvl.id > progress.highestUnlockedLevel;
              return (
                <li key={lvl.id}>
                  {locked ? (
                    <div className="flex items-center justify-between rounded border border-cyan-900/40 px-3 py-2 opacity-50">
                      <span className="font-mono text-xs">
                        LVL {lvl.id} — {lvl.name}
                      </span>
                      <span className="font-mono text-[10px] text-amber-400/80">
                        LOCKED
                      </span>
                    </div>
                  ) : (
                    <Link
                      href={`/game?level=${lvl.id}`}
                      className="flex items-center justify-between rounded border border-cyan-400/20 bg-cyan-400/5 px-3 py-2 transition hover:border-cyan-400/50"
                    >
                      <span className="font-mono text-xs text-cyan-100">
                        LVL {lvl.id} — {lvl.name}
                      </span>
                      <span className="font-mono text-[10px] text-lime-300">
                        {lvl.gridSize}×{lvl.gridSize}
                      </span>
                    </Link>
                  )}
                </li>
              );
            })}
          </ul>
        </section>

        <CheckInPanel />
      </main>

      <footer className="mt-8 text-center font-mono text-[10px] text-cyan-500/40">
        Cyber Battleship · Base Standard Web App
      </footer>
    </div>
  );
}
