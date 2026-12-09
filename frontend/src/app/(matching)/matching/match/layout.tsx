import { stitchFontVariables } from "@/lib/stitchFonts";

/** F31: Der Match-Screen hat eigene Schriften (Instrument Sans + Alata) – nur in diesem Route-Segment geladen. */
export default function MatchLayout({ children }: LayoutProps<"/matching/match">) {
  return (
    <div
      className={`${stitchFontVariables} flex w-full flex-1 flex-col self-stretch bg-match-primary font-match-body text-white antialiased`}
    >
      {children}
    </div>
  );
}
