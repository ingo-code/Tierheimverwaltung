import type { Metadata } from "next";
import { StaffOnly } from "@/components/auth/RoleGate";
import { NewEnclosureForm } from "@/components/boxes/NewEnclosureForm";
import { getEnclosureFormOptions } from "@/lib/api/enclosures";
import { createEnclosureAction } from "./actions";

export const metadata: Metadata = { title: "Neues Gehege anlegen" };

/** Neues Gehege anlegen (BX-5): Bereiche und freie Tiere kommen frisch aus Laravel. */
export default function NewEnclosurePage() {
  return (
    <StaffOnly>
      <NewEnclosureLoader />
    </StaffOnly>
  );
}

async function NewEnclosureLoader() {
  const options = await getEnclosureFormOptions();

  return <NewEnclosureForm options={options} save={createEnclosureAction} />;
}
