import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Providers } from "./providers";
import { Toaster } from "@/components/ui/toaster";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Siggy Flip - Web3 Backdive Betting Game",
  description:
    "Double or nothing backdive game on Ritual Chain. Pick FACE or TAIL, bet RITUAL tokens, and watch Siggy do the backdive to win 2x!",
  keywords: [
    "Ritual",
    "Siggy",
    "Siggy Flip",
    "Web3",
    "Betting",
    "Blockchain",
    "RITUAL",
    "Backdive",
  ],
  icons: {
    icon: "/siggy-front.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <Providers>{children}</Providers>
        <Toaster />
      </body>
    </html>
  );
}
