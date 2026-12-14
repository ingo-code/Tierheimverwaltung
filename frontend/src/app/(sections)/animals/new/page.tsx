import type { Metadata } from "next";
import { AnimalForm } from "@/components/animals/AnimalForm";
import { StaffOnly } from "@/components/auth/RoleGate";
import { ButtonLink } from "@/components/ui/Button";
import { createAnimalAction } from "./actions";

export const metadata: Metadata = { title: "Tier anlegen" };

export default function NewAnimalPage() {
  return (
    <StaffOnly>
      <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <h1 className="font-serif text-display-mobile text-forest lg:text-display">Tier anlegen</h1>
        <ButtonLink href="/animals" variant="ghost">
          ← Zur Liste
        </ButtonLink>
      </header>
      <AnimalForm action={createAnimalAction} />
    </StaffOnly>
  );
}
