"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { base } from "wagmi/chains";
import {
  useAccount,
  useConnect,
  useDisconnect,
  useSwitchChain,
} from "wagmi";

function WalletSheet({
  onClose,
  connectors,
  isConnecting,
  onConnect,
}: {
  onClose: () => void;
  connectors: ReturnType<typeof useConnect>["connectors"];
  isConnecting: boolean;
  onConnect: (connector: ReturnType<typeof useConnect>["connectors"][number]) => void;
}) {
  return (
    <div
      className="fixed inset-0 z-[9999] flex items-end justify-center bg-black/70 backdrop-blur-sm"
      role="presentation"
      onClick={onClose}
    >
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Connect wallet"
          className="mb-[env(safe-area-inset-bottom)] w-full max-w-md rounded-t-2xl border border-cyan-400/30 bg-[#0a1628] p-4 shadow-[0_0_40px_rgba(0,245,255,0.15)]"
          onClick={(e) => e.stopPropagation()}
          onKeyDown={(e) => e.stopPropagation()}
        >
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-display text-lg tracking-widest text-cyan-300">
              CONNECT WALLET
            </h2>
            <button
              type="button"
              aria-label="Close wallet sheet"
              onClick={onClose}
              className="text-xl leading-none text-[#ff00aa]"
            >
              ×
            </button>
          </div>
          <ul className="max-h-[50vh] space-y-2 overflow-y-auto">
            {connectors.length === 0 ? (
              <li className="font-mono text-sm text-cyan-300/60">
                No wallets detected. Open in a wallet browser or install an
                extension.
              </li>
            ) : (
              connectors.map((connector) => (
                <li key={connector.uid}>
                  <button
                    type="button"
                    disabled={isConnecting}
                    onClick={() => onConnect(connector)}
                    className="w-full rounded border border-cyan-400/20 bg-cyan-400/5 px-4 py-3 text-left font-mono text-sm text-cyan-100 transition hover:border-cyan-400/50 hover:bg-cyan-400/10 disabled:opacity-50"
                  >
                    {connector.name}
                  </button>
                </li>
              ))
            )}
          </ul>
        </div>
      </div>
  );
}

export function WalletBar() {
  const [mounted, setMounted] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const { address, isConnected, chainId } = useAccount();
  const { connectors, connect, isPending: isConnecting } = useConnect();
  const { disconnect } = useDisconnect();
  const { switchChain, isPending: isSwitching } = useSwitchChain();

  const wrongNetwork = isConnected && chainId !== base.id;

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!sheetOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [sheetOpen]);

  const shortAddress = address
    ? `${address.slice(0, 6)}…${address.slice(-4)}`
    : "";

  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        {wrongNetwork && (
          <button
            type="button"
            onClick={() => switchChain({ chainId: base.id })}
            disabled={isSwitching}
            className="rounded border border-amber-400/60 bg-amber-400/10 px-3 py-1.5 font-mono text-xs text-amber-300"
          >
            {isSwitching ? "Switching…" : "Wrong network — switch to Base"}
          </button>
        )}
        {isConnected ? (
          <>
            <span className="font-mono text-xs text-cyan-300/80">
              {shortAddress}
            </span>
            <button
              type="button"
              onClick={() => disconnect()}
              className="neon-btn-outline px-3 py-1.5 text-xs"
            >
              Disconnect
            </button>
          </>
        ) : (
          <button
            type="button"
            onClick={() => setSheetOpen(true)}
            className="neon-btn px-4 py-2 text-xs"
          >
            Connect wallet
          </button>
        )}
      </div>
      {mounted &&
        sheetOpen &&
        createPortal(
          <WalletSheet
            onClose={() => setSheetOpen(false)}
            connectors={connectors}
            isConnecting={isConnecting}
            onConnect={(connector) => {
              connect({ connector, chainId: base.id });
              setSheetOpen(false);
            }}
          />,
          document.body,
        )}
    </>
  );
}
