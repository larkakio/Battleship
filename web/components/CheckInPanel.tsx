"use client";

import { useMemo } from "react";
import { base } from "wagmi/chains";
import {
  useAccount,
  useReadContract,
  useSwitchChain,
  useWriteContract,
} from "wagmi";
import {
  CHECK_IN_CONTRACT_ADDRESS,
  checkInAbi,
} from "@/lib/contracts/checkInAbi";

const ZERO_ADDRESS = "0x0000000000000000000000000000000000000000";

export function CheckInPanel() {
  const { address, isConnected, chainId } = useAccount();
  const { switchChainAsync, isPending: isSwitching } = useSwitchChain();
  const { writeContractAsync, isPending: isWriting } = useWriteContract();

  const contractReady =
    CHECK_IN_CONTRACT_ADDRESS.toLowerCase() !== ZERO_ADDRESS;

  const today = useMemo(() => {
    if (typeof window === "undefined") return BigInt(0);
    return BigInt(Math.floor(Date.now() / 1000 / 86400) + 1);
  }, []);

  const { data: lastDay, refetch } = useReadContract({
    address: CHECK_IN_CONTRACT_ADDRESS,
    abi: checkInAbi,
    functionName: "lastCheckInDay",
    args: address ? [address] : undefined,
    query: {
      enabled: Boolean(address && contractReady),
    },
  });

  const { data: streak } = useReadContract({
    address: CHECK_IN_CONTRACT_ADDRESS,
    abi: checkInAbi,
    functionName: "streak",
    args: address ? [address] : undefined,
    query: {
      enabled: Boolean(address && contractReady),
    },
  });

  const alreadyChecked = lastDay !== undefined && lastDay === today;
  const baseId = base.id;

  async function handleCheckIn() {
    if (!isConnected || !address) return;
    if (!contractReady) return;

    if (chainId !== baseId) {
      await switchChainAsync({ chainId: baseId });
    }

    await writeContractAsync({
      address: CHECK_IN_CONTRACT_ADDRESS,
      abi: checkInAbi,
      functionName: "checkIn",
      chainId: baseId,
    });

    await refetch();
  }

  const disabled =
    !isConnected ||
    !contractReady ||
    alreadyChecked ||
    isWriting ||
    isSwitching;

  return (
    <section className="neon-panel p-4">
      <h2 className="font-display mb-2 text-sm tracking-widest text-[#ff00aa]">
        DAILY CHECK-IN
      </h2>
      <p className="mb-3 font-mono text-xs text-cyan-300/70">
        On-chain streak on Base mainnet. Gas only — no ETH fee.
      </p>
      {!contractReady && (
        <p className="mb-2 font-mono text-xs text-amber-300/80">
          Set NEXT_PUBLIC_CHECK_IN_CONTRACT_ADDRESS after deploy.
        </p>
      )}
      {isConnected && streak !== undefined && (
        <p className="mb-2 font-mono text-xs text-lime-300">
          Streak: {streak.toString()} day{streak === BigInt(1) ? "" : "s"}
        </p>
      )}
      <button
        type="button"
        onClick={handleCheckIn}
        disabled={disabled}
        className="neon-btn w-full py-3 text-sm disabled:opacity-40"
      >
        {!isConnected
          ? "Connect wallet to check in"
          : alreadyChecked
            ? "Already checked in today"
            : isWriting || isSwitching
              ? "Processing…"
              : "Check in on Base"}
      </button>
    </section>
  );
}
