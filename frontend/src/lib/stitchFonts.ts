import { Alata, Instrument_Sans, Red_Hat_Mono } from "next/font/google";

/**
 * Schriften der Stitch-Designs (Instrument Sans + Alata) – nur in den Route-Segmenten geladen,
 * die sie brauchen (F31): Match-Screen, Tierakte, Box-Verwaltung.
 * Nutzung: `font-match-display` / `font-match-body` / `font-stitch-mono` (Zahlen wie „24 m²“, „85%“).
 */
const instrument = Instrument_Sans({ variable: "--font-instrument", subsets: ["latin"], weight: ["600", "700"] });
const alata = Alata({ variable: "--font-alata", subsets: ["latin"], weight: "400" });
const redHatMono = Red_Hat_Mono({ variable: "--font-red-hat-mono", subsets: ["latin"], weight: "500" });

export const stitchFontVariables = `${instrument.variable} ${alata.variable} ${redHatMono.variable}`;
