# Cyber Battleship

Mobile-first Battleship game with cyberpunk neon UI, swipe-to-fire combat, and five progressive sectors. Built as a **Base standard web app** (wagmi + viem, no Farcaster SDK).

## Stack

- **web/** — Next.js App Router, TypeScript, Tailwind
- **contracts/** — Foundry `CheckIn` contract (daily on-chain check-in, gas only)

## Setup

```bash
cd web && npm install && npm run dev
```

**Production:** [https://battleship-sooty.vercel.app](https://battleship-sooty.vercel.app)

Copy `.env.example` to `web/.env.local` for local dev.

## Contracts

```bash
cd contracts && forge test
forge script script/Deploy.s.sol --rpc-url $BASE_RPC_URL --broadcast
```

**Deployed CheckIn (Base mainnet):** `0x4D43d7f03879bC7802AB9Ae530AE0eC93Db7Ff29`  
Set `NEXT_PUBLIC_CHECK_IN_CONTRACT_ADDRESS` in `web/.env.local` (and Vercel env).

## Base App checklist

- [x] wagmi + viem + `@base-org/account` connector
- [x] `chains: [base, mainnet]` for network switching
- [x] Builder code `bc_3epd24pz` via `ox` `Attribution.toDataSuffix` on wagmi `dataSuffix` (all writes)
- [x] `<meta name="base:app_id" content="6a0c03a96b7916c4b40951c4" />` in root layout
- [x] Wallet connect sheet via `createPortal` to `document.body`
- [x] Domain registered on [base.dev](https://base.dev) — `battleship-sooty.vercel.app`
- [x] `NEXT_PUBLIC_BUILDER_CODE=bc_3epd24pz` (Vercel env + wagmi client `dataSuffix`)
- [ ] Verify attribution at [builder-code-checker](https://builder-code-checker.vercel.app/) after mainnet txs

## Game controls

- **Enemy grid:** swipe and release (or tap) to fire
- **Level 3+:** full-row/column swipe for sonar ping
- **Placement:** Auto-deploy fleet → Launch battle

## Deploy (Vercel)

- Root Directory: `web`
- Production URL: `https://battleship-sooty.vercel.app`
- Required env: `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_BASE_APP_ID`, `NEXT_PUBLIC_CHECK_IN_CONTRACT_ADDRESS`, `NEXT_PUBLIC_BUILDER_CODE=bc_3epd24pz`, `NEXT_PUBLIC_CHAIN_ID=8453`

## Assets

- `web/public/app-icon.jpg` — 1:1, ≤1024px, ≤1MB
- `web/public/app-thumbnail.jpg` — 1.91:1, ≤1MB
