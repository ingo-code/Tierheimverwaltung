import type { ComponentType } from "react";
import type { NavigationIcon } from "@/lib/navigation";
import { Grid } from "./Grid";
import { Paw } from "./Paw";
import { Person } from "./Person";
import type { IconProps } from "./SvgIcon";

export { Grid, Paw, Person };
export type { IconProps };

/** Ordnet die Icon-Namen aus navigation.ts den Komponenten zu. */
export const navigationIcons: Record<
  NavigationIcon,
  ComponentType<IconProps>
> = {
  paw: Paw,
  person: Person,
  grid: Grid,
};
