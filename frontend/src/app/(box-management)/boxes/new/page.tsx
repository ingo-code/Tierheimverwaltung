import type { Metadata } from "next";
import { Suspense } from "react";
import { NewEnclosureForm } from "@/components/boxes/NewEnclosureForm";
import { getEnclosureFormOptions } from "@/lib/api/enclosures";
import { createEnclosureAction } from "./actions";

export const metadata: Metadata = { title: "Neues Gehege anlegen" };

/** Neues Gehege anlegen (BX-5): Bereiche und freie Tiere kommen frisch aus Laravel. */
export default function NewEnclosurePage() {
  return (
    <Suspense fallback={<p className="p-8 text-sm text-file-ink-muted">Formular wird geladen …</p>}>
      <NewEnclosureLoader />
    </Suspense>
  );
}

async function NewEnclosureLoader() {
  const options = await getEnclosureFormOptions();

  return <NewEnclosureForm options={options} save={createEnclosureAction} />;
}
