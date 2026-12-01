import { type IconProps, SvgIcon } from "./SvgIcon";

export function Paw(props: IconProps) {
  return (
    <SvgIcon {...props}>
      <g fill="currentColor">
        <ellipse cx="6" cy="10" rx="2.1" ry="2.6" />
        <ellipse cx="9.6" cy="5.8" rx="2.1" ry="2.7" />
        <ellipse cx="14.4" cy="5.8" rx="2.1" ry="2.7" />
        <ellipse cx="18" cy="10" rx="2.1" ry="2.6" />
        <path d="M12 11.2c-2.6 0-5.6 3.7-5.6 6.2 0 1.7 1.3 2.6 2.9 2.6 1.1 0 1.8-.5 2.7-.5s1.6.5 2.7.5c1.6 0 2.9-.9 2.9-2.6 0-2.5-3-6.2-5.6-6.2Z" />
      </g>
    </SvgIcon>
  );
}
