import { Alata, Instrument_Sans } from "next/font/google";

/** F31: Der Match-Screen hat eigene Schriften (Instrument Sans + Alata) – nur in diesem Route-Segment geladen. */
const instrument = Instrument_Sans({ variable: "--font-instrument", subsets: ["latin"], weight: ["600", "700"] });
const alata = Alata({ variable: "--font-alata", subsets: ["latin"], weight: "400" });

export default function MatchLayout({ children }: LayoutProps<"/matching/match">) {
  return (
    <div
      className={`${instrument.variable} ${alata.variable} flex w-full flex-1 flex-col self-stretch bg-match-primary font-match-body text-white antialiased`}
    >
      {children}
    </div>
  );
}
