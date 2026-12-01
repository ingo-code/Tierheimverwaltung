import type { ReactNode } from "react";

export type IconProps = {
  className?: string;
};

type SvgIconProps = IconProps & {
  children: ReactNode;
};

/** Gemeinsame Hülle: 24er-Raster, dekorativ, Farbe über currentColor. */
export function SvgIcon({ className = "size-5", children }: SvgIconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      {children}
    </svg>
  );
}
