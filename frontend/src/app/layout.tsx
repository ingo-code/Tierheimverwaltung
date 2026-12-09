import type { Metadata } from "next";
import { Newsreader, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const newsreader = Newsreader({
  variable: "--font-newsreader",
  subsets: ["latin"],
  style: ["normal", "italic"],
});

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "Tierheim Waldblick",
    template: "%s · Tierheim Waldblick",
  },
  description: "Verwaltung für das Tierheim Waldblick",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="de"
      className={`${newsreader.variable} ${jakarta.variable} h-full antialiased`}
      // Browser-Erweiterungen (LastPass, Grammarly) setzen vor der Hydration
      // eigene Attribute auf <html>/<body>; gilt nur für dieses eine Element.
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col" suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
