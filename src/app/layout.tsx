import type { Metadata } from "next";
import { ViewerProvider } from "@/context/ViewerContext";
import FacebookPixel from "@/components/FacebookPixel";
import { Anuphan, Trirong } from "next/font/google";
import "./globals.css";

// ฟอนต์ทั้งไซต์: หัวข้อ Trirong (มีหัว) + เนื้อความ Anuphan — โหลดเฉพาะ weight ที่ใช้จริง
const trirong = Trirong({
  variable: "--vt-font-head",
  subsets: ["thai", "latin"],
  weight: ["600", "700"],
  display: "swap",
});

const anuphan = Anuphan({
  variable: "--vt-font-body",
  subsets: ["thai", "latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "VolumeTrader Pro — เรียนรู้การวิเคราะห์ Volume เพื่อทำกำไรในตลาดจริง",
  description:
    "คอร์สเรียนออนไลน์ด้าน Volume Trading สำหรับนักเทรดไทย เรียนรู้เทคนิคการวิเคราะห์ Volume ที่ใช้ได้จริงในตลาด Forex, Gold และหุ้นไทย โดยผู้เชี่ยวชาญมืออาชีพ",
  keywords:
    "Volume Trading, คอร์สเทรด, Forex, Gold, หุ้นไทย, Order Flow, Volume Profile, นักเทรด",
  openGraph: {
    title: "VolumeTrader Pro — เรียนรู้การวิเคราะห์ Volume",
    description:
      "คอร์สเรียนออนไลน์ด้าน Volume Trading สำหรับนักเทรดไทย",
    locale: "th_TH",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="th" data-scroll-behavior="smooth">
      <body
        className={`${trirong.variable} ${anuphan.variable} font-sans antialiased`}
      >
        <FacebookPixel />
        <ViewerProvider>{children}</ViewerProvider>
      </body>
    </html>
  );
}
