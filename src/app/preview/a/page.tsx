import type { Metadata } from "next";
import { Anuphan } from "next/font/google";
import VariantA from "@/components/preview/VariantA";

const anuphan = Anuphan({ subsets: ["thai", "latin"], weight: ["300", "400", "500", "600", "700"], variable: "--vt-font-body", display: "swap" });

export const metadata: Metadata = { title: "Preview A — ตามแบรนด์ | VolumeTrader Pro" };

export default function PreviewA() {
  return (
    <main className={anuphan.variable}>
      <VariantA />
    </main>
  );
}
