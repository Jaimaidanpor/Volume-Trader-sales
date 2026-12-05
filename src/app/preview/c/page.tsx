import type { Metadata } from "next";
import { IBM_Plex_Sans_Thai, IBM_Plex_Mono, Chakra_Petch } from "next/font/google";
import VariantC from "@/components/preview/VariantC";

const plexThai = IBM_Plex_Sans_Thai({ subsets: ["thai", "latin"], weight: ["400", "500", "600", "700"], variable: "--vt-font-body", display: "swap" });
const chakra = Chakra_Petch({ subsets: ["thai", "latin"], weight: ["600", "700"], variable: "--vt-font-head", display: "swap" });
const plexMono = IBM_Plex_Mono({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--vt-font-num", display: "swap" });

export const metadata: Metadata = { title: "Preview C — Trading Terminal | VolumeTrader Pro" };

export default function PreviewC() {
  return (
    <main className={`${plexThai.variable} ${plexMono.variable} ${chakra.variable}`} style={{ ["--vt-head-lh" as string]: "1.3" }}>
      <VariantC />
    </main>
  );
}
