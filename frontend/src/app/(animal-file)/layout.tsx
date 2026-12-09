import { StitchLayout } from "@/components/ui/StitchLayout";

/** Tierakte (docs/design/Tier-Detail): Aktenkopf (Zurück / Speichern) kommt aus AnimalFile. */
export default function AnimalFileLayout({ children }: LayoutProps<"/">) {
  return <StitchLayout>{children}</StitchLayout>;
}
