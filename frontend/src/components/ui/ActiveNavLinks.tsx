"use client";

import { usePathname } from "next/navigation";
import { activeNavigationKey } from "@/lib/navigation";
import { NavLinks } from "./NavLinks";

/** Liest die aktuelle URL und markiert den passenden Bereich. */
export function ActiveNavLinks() {
  const pathname = usePathname();

  return <NavLinks activeKey={activeNavigationKey(pathname)} />;
}
