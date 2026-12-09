import { Alata, Instrument_Sans } from "next/font/google";

/**
 * Schriften der Stitch-Designs (Instrument Sans + Alata) – nur in den Route-Segmenten geladen,
 * die sie brauchen (F31): Match-Screen und Tierakte. Nutzung: `font-match-display` / `font-match-body`.
 */
const instrument = Instrument_Sans({ variable: "--font-instrument", subsets: ["latin"], weight: ["600", "700"] });
const alata = Alata({ variable: "--font-alata", subsets: ["latin"], weight: "400" });

export const stitchFontVariables = `${instrument.variable} ${alata.variable}`;
