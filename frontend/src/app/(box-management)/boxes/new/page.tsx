import type { Metadata } from "next";
import { ComingSoon } from "@/components/ui/ComingSoon";

export const metadata: Metadata = { title: "Neues Gehege anlegen" };

/** Platzhalter bis zum Design der Anlegen-Seite (BX-5). */
export default function NewEnclosurePage() {
  return (
    <div className="p-8">
      <ComingSoon title="Neues Gehege anlegen" />
    </div>
  );
}
