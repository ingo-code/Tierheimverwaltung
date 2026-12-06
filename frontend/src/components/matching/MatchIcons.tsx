/**
 * Material Symbols (Outlined, Apache-2.0) als Inline-SVG: close, star (gefüllt), chat_bubble.
 * next/font bietet Material Symbols nicht an – so braucht es kein externes Icon-Stylesheet.
 */
type IconProps = { size: number; className?: string };

function MaterialIcon({ size, className, path }: IconProps & { path: string }) {
  return (
    <svg viewBox="0 -960 960 960" width={size} height={size} fill="currentColor" aria-hidden="true" className={className}>
      <path d={path} />
    </svg>
  );
}

export const CloseIcon = (props: IconProps) => (
  <MaterialIcon {...props} path="m256-200-56-56 224-224-224-224 56-56 224 224 224-224 56 56-224 224 224 224-56 56-224-224-224 224Z" />
);

export const StarIcon = (props: IconProps) => (
  <MaterialIcon {...props} path="m233-80 65-281L80-550l288-25 112-265 112 265 288 25-218 189 65 281-247-149L233-80Z" />
);

export const ChatBubbleIcon = (props: IconProps) => (
  <MaterialIcon
    {...props}
    path="M80-80v-720q0-33 23.5-56.5T160-880h640q33 0 56.5 23.5T880-800v480q0 33-23.5 56.5T800-240H240L80-80Zm126-240h594v-480H160v525l46-45Zm-46 0v-480 480Z"
  />
);
