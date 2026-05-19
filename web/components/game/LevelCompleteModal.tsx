"use client";

type LevelCompleteModalProps = {
  level: number;
  isWin: boolean;
  onContinue: () => void;
  onRetry: () => void;
  onHome: () => void;
};

export function LevelCompleteModal({
  level,
  isWin,
  onContinue,
  onRetry,
  onHome,
}: LevelCompleteModalProps) {
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 p-4 backdrop-blur-md">
      <div className="neon-panel max-w-sm w-full p-6 text-center">
        {isWin ? (
          <>
            <p className="font-display mb-1 text-2xl text-[#b8ff00] neon-text-lime">
              SECTOR CLEARED
            </p>
            <p className="mb-4 font-mono text-sm text-cyan-300/80">
              Level {level} complete. Advance to the next sector?
            </p>
            {level < 5 ? (
              <button type="button" onClick={onContinue} className="neon-btn mb-2 w-full py-3">
                Continue to Level {level + 1}
              </button>
            ) : (
              <p className="mb-4 font-mono text-xs text-[#ff00aa]">
                OMEGA GRID CLEARED — All sectors conquered.
              </p>
            )}
          </>
        ) : (
          <>
            <p className="font-display mb-1 text-2xl text-[#ff00aa]">FLEET LOST</p>
            <p className="mb-4 font-mono text-sm text-cyan-300/80">
              Retry Level {level} or return to command.
            </p>
            <button type="button" onClick={onRetry} className="neon-btn mb-2 w-full py-3">
              Retry sector
            </button>
          </>
        )}
        <button type="button" onClick={onHome} className="neon-btn-outline w-full py-2 text-sm">
          Command center
        </button>
      </div>
    </div>
  );
}
