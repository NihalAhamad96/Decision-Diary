import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "./providers";

export const metadata: Metadata = {
  title: "ThinkTrace — Decision Diary",
  description: "Track decisions, review outcomes, and discover your decision patterns.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen font-sans antialiased noise-bg gradient-bg">
        {/* Global animated glow background */}
        <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
          <div className="absolute -top-24 -left-24 h-72 w-72 rounded-full bg-indigo-500/25 blur-3xl floaty" />
          <div
            className="absolute top-32 -right-24 h-80 w-80 rounded-full bg-fuchsia-500/20 blur-3xl floaty"
            style={{ animationDelay: "1.2s" }}
          />
          <div
            className="absolute bottom-[-120px] left-1/2 h-[420px] w-[420px] -translate-x-1/2 rounded-full bg-cyan-500/15 blur-3xl floaty"
            style={{ animationDelay: "2.2s" }}
          />
        </div>

        {/* App wrapper */}
        <div className="relative min-h-screen">
          <Providers>{children}</Providers>
        </div>
      </body>
    </html>
  );
}
