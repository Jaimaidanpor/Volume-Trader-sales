import type { Metadata } from "next";
import { Anuphan, Trirong } from "next/font/google";
import VariantA from "@/components/preview/VariantA";

const trirong = Trirong({ subsets: ["thai", "latin"], weight: ["600", "700"], variable: "--vt-font-head", display: "swap" });
const anuphan = Anuphan({ subsets: ["thai", "latin"], weight: ["300", "400", "500", "600", "700"], variable: "--vt-font-body", display: "swap" });

export const metadata: Metadata = { title: "Preview A — ตามแบรนด์ | VolumeTrader Pro" };

export default function PreviewA() {
  return (
    <main className={`${anuphan.variable} ${trirong.variable}`} style={{ ["--vt-head-lh" as string]: "1.4" }}>
      <VariantA />
    </main>
  );
}
