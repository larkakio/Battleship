import { createConfig, createStorage, cookieStorage, http } from "wagmi";
import { base, mainnet } from "wagmi/chains";
import { baseAccount, injected } from "wagmi/connectors";
import { Attribution } from "ox/erc8021";

const builderCode = process.env.NEXT_PUBLIC_BUILDER_CODE;
const suffixOverride = process.env.NEXT_PUBLIC_BUILDER_CODE_SUFFIX;

function resolveDataSuffix(): `0x${string}` | undefined {
  if (suffixOverride?.startsWith("0x")) {
    return suffixOverride as `0x${string}`;
  }
  if (builderCode && builderCode.startsWith("bc_")) {
    return Attribution.toDataSuffix({ codes: [builderCode] });
  }
  return undefined;
}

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
  ...(resolveDataSuffix() ? { dataSuffix: resolveDataSuffix() } : {}),
});

declare module "wagmi" {
  interface Register {
    config: typeof config;
  }
}
