/**
 * Material Symbols (Outlined, Apache-2.0) als Inline-SVG im 960er-Raster.
 * next/font bietet Material Symbols nicht an – so braucht es kein externes Icon-Stylesheet.
 */
export type MaterialIconProps = { size: number; className?: string };

export function MaterialIcon({ size, className, path }: MaterialIconProps & { path: string }) {
  return (
    <svg viewBox="0 -960 960 960" width={size} height={size} fill="currentColor" aria-hidden="true" className={className}>
      <path d={path} />
    </svg>
  );
}
