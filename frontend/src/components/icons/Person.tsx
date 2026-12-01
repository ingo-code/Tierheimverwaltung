import { type IconProps, SvgIcon } from "./SvgIcon";

export function Person(props: IconProps) {
  return (
    <SvgIcon {...props}>
      <g
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      >
        <circle cx="12" cy="8" r="3.5" />
        <path d="M5 20v-.8C5 16.3 7.3 14 10.2 14h3.6c2.9 0 5.2 2.3 5.2 5.2v.8Z" />
      </g>
    </SvgIcon>
  );
}
