/** Öffentlicher Bereich für Interessent:innen – ohne Personal-Navigation, Hintergrund wie code.html. */
export default function MatchingLayout({ children }: LayoutProps<"/">) {
  return <main className="flex flex-1 flex-col items-center justify-center bg-deck-stage">{children}</main>;
}
