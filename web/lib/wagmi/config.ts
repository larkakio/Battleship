import { createConfig, createStorage, cookieStorage, http } from "wagmi";
import { base, mainnet } from "wagmi/chains";
import { baseAccount, injected } from "wagmi/connectors";
import { Attribution } from "ox/erc8021";

/**
 * Builder Code from base.dev → Settings → Builder Codes.
 * @see https://docs.base.org/apps/builder-codes/app-developers
 */
const BUILDER_CODE =
  process.env.NEXT_PUBLIC_BUILDER_CODE ?? "bc_3epd24pz";

const suffixOverride = process.env.NEXT_PUBLIC_BUILDER_CODE_SUFFIX;

function resolveDataSuffix(): `0x${string}` {
  if (suffixOverride?.startsWith("0x")) {
    return suffixOverride as `0x${string}`;
  }
  return Attribution.toDataSuffix({
    codes: [BUILDER_CODE],
  });
}

/** Appended to every wagmi write (e.g. checkIn) per ERC-8021 */
export const BUILDER_DATA_SUFFIX = resolveDataSuffix();

const connectors = [
  injected(),
  baseAccount({
    appName: "Cyber Battleship",
  }),
];

export const config = createConfig({
  chains: [base, mainnet],
  connectors,
  storage: createStorage({ storage: cookieStorage }),
  ssr: true,
  transports: {
    [base.id]: http(),
    [mainnet.id]: http(),
  },
  dataSuffix: BUILDER_DATA_SUFFIX,
});

declare module "wagmi" {
  interface Register {
    config: typeof config;
  }
}
