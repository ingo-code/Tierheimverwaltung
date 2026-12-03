import Link from "next/link";
import type { ComponentProps } from "react";

type Variant = "primary" | "ghost";

/** Design.md: Buttons rounded-full, min. 48px, Primär forest + weiß, Ghost mit feinem Rahmen. */
export function buttonClasses(variant: Variant = "primary"): string {
  const base =
    "focus-ring inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-7 text-label-md transition disabled:cursor-not-allowed disabled:opacity-60";
  const variants: Record<Variant, string> = {
    primary: "bg-forest text-white hover:scale-[1.02] hover:bg-forest-deep",
    ghost: "border border-forest/12 bg-white/76 text-ink hover:bg-forest/8",
  };
  return `${base} ${variants[variant]}`;
}

type ButtonLinkProps = ComponentProps<typeof Link> & { variant?: Variant };

export function ButtonLink({ variant, className, ...props }: ButtonLinkProps) {
  return <Link {...props} className={`${buttonClasses(variant)} ${className ?? ""}`} />;
}
