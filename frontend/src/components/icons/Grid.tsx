import { type IconProps, SvgIcon } from "./SvgIcon";

/** Raute/Gitter (#) – steht für Boxen. */
export function Grid(props: IconProps) {
  return (
    <SvgIcon {...props}>
      <path
        d="M9 4v16M15 4v16M4 9h16M4 15h16"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </SvgIcon>
  );
}
