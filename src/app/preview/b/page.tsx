import type { Metadata } from "next";
import { Kanit, Prompt } from "next/font/google";
import VariantB from "@/components/preview/VariantB";

const kanit = Kanit({ subsets: ["thai", "latin"], weight: ["700", "800"], variable: "--vt-font-head", display: "swap" });
const prompt = Prompt({ subsets: ["thai", "latin"], weight: ["400", "500", "600", "700", "800"], variable: "--vt-font-body", display: "swap" });

export const metadata: Metadata = { title: "Preview B — เพลย์บุ๊กคอร์สออนไลน์ | VolumeTrader Pro" };

export default function PreviewB() {
  return (
    <main className={`${prompt.variable} ${kanit.variable}`} style={{ ["--vt-head-lh" as string]: "1.3" }}>
      <VariantB />
    </main>
  );
}
