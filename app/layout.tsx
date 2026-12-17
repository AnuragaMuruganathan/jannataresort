import type { Metadata, Viewport } from "next";
import { Alegreya_Sans, Lato } from "next/font/google";
import "./globals.css";
import { STAGE_SCRIPT } from "@/components/introStage";

const display = Alegreya_Sans({ subsets: ["latin"], weight: ["400", "500"], variable: "--f-display", display: "swap" });
const body = Lato({ subsets: ["latin"], weight: ["400", "700"], variable: "--f-body", display: "swap" });

export const metadata: Metadata = {
  title: "The Sankara Resort Ubud | Rooms, Pool Villas and Spa in Bali",
  description: "Thirty Balinese-styled rooms and pool villas in a garden of frangipani and coconut palms in Kumbuh, Mas, 15 minutes from central Ubud.",
};
export const viewport: Viewport = { themeColor: "#0f2e2a", width: "device-width", initialScale: 1 };

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`} suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: STAGE_SCRIPT }} /></head>
      <body>{children}</body>
    </html>
  );
}
