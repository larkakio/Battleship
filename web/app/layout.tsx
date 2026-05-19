import type { Metadata, Viewport } from "next";
import { Orbitron, Share_Tech_Mono } from "next/font/google";
import { Web3Providers } from "@/lib/wagmi/providers";
import "./globals.css";

const orbitron = Orbitron({
  variable: "--font-orbitron",
  subsets: ["latin"],
  weight: ["500", "700", "900"],
});

const shareTech = Share_Tech_Mono({
  variable: "--font-share-tech",
  subsets: ["latin"],
  weight: "400",
});

const baseAppId =
  process.env.NEXT_PUBLIC_BASE_APP_ID ?? "6a0c03a96b7916c4b40951c4";

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ?? "https://battleship-sooty.vercel.app",
  ),
  title: "Cyber Battleship",
  description:
    "Neon fleet warfare on Base — swipe to fire, clear sectors, daily on-chain check-in.",
  icons: {
    icon: "/app-icon.jpg",
    apple: "/app-icon.jpg",
  },
  openGraph: {
    title: "Cyber Battleship",
    description: "Mobile battleship with cyberpunk neon visuals on Base.",
    images: ["/app-thumbnail.jpg"],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#050508",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${orbitron.variable} ${shareTech.variable} h-full`}
    >
      <head>
        <meta name="base:app_id" content={baseAppId} />
      </head>
      <body className="scanlines min-h-dvh overflow-x-hidden font-mono antialiased">
        <Web3Providers>{children}</Web3Providers>
      </body>
    </html>
  );
}
