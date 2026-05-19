# Cyber Battleship

Mobile-first Battleship game with cyberpunk neon UI, swipe-to-fire combat, and five progressive sectors. Built as a **Base standard web app** (wagmi + viem, no Farcaster SDK).

## Stack

- **web/** — Next.js App Router, TypeScript, Tailwind
- **contracts/** — Foundry `CheckIn` contract (daily on-chain check-in, gas only)

## Setup

```bash
cd web && npm install && npm run dev
```

Copy `.env.example` to `web/.env.local` and fill in values after registering on [base.dev](https://base.dev).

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
- [x] Builder code via `ox` `Attribution.toDataSuffix` on wagmi config `dataSuffix`
- [x] `<meta name="base:app_id" />` in root layout
- [x] Wallet connect sheet via `createPortal` to `document.body`
- [ ] Register on base.dev and set real `NEXT_PUBLIC_BASE_APP_ID` / `NEXT_PUBLIC_BUILDER_CODE`
- [ ] Verify attribution at [builder-code-checker](https://builder-code-checker.vercel.app/) after mainnet txs

## Game controls

- **Enemy grid:** swipe and release (or tap) to fire
- **Level 3+:** full-row/column swipe for sonar ping
- **Placement:** Auto-deploy fleet → Launch battle

## Deploy (Vercel)

- Root Directory: `web`
- Add all `NEXT_PUBLIC_*` env vars

## Assets

- `web/public/app-icon.jpg` — 1:1, ≤1024px, ≤1MB
- `web/public/app-thumbnail.jpg` — 1.91:1, ≤1MB
