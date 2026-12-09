import { StitchLayout } from "@/components/ui/StitchLayout";

/** Box-Verwaltung (docs/design/Gehäge): Schriften und Flächen des Stitch-Designs, oben die TopNav. */
export default function BoxManagementLayout({ children }: LayoutProps<"/">) {
  return <StitchLayout>{children}</StitchLayout>;
}
