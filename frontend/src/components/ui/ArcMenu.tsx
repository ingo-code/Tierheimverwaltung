import Link from "next/link";
import { navigationIcons } from "@/components/icons";
import { arcOrder, type NavigationTone } from "@/lib/navigation";

const toneClasses: Record<NavigationTone, string> = {
  terracotta: "bg-terracotta text-white",
  light: "bg-white text-forest",
  forest: "bg-forest text-white",
};

/**
 * Position je Bogenplatz (0 = oben bzw. links).
 * Handy: Mitte des Buttons bei left-%, Desktop: px im 320×640-Panel.
 */
const positionClasses = [
  "left-[18%] top-[90px] lg:left-[132px] lg:top-[97px]",
  "left-1/2 top-[30px] lg:left-[54px] lg:top-[292px]",
  "left-[82%] top-[90px] lg:left-[132px] lg:top-[487px]",
];

function ArcLine() {
  return (
    <>
      {/* Handy: Kurve durch die drei Button-Mitten */}
      <svg
        aria-hidden="true"
        viewBox="0 0 100 200"
        preserveAspectRatio="none"
        className="absolute inset-0 size-full lg:hidden"
      >
        <defs>
          <linearGradient id="arc-gradient-mobile" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" style={{ stopColor: "var(--color-terracotta)" }} />
            <stop offset="50%" style={{ stopColor: "var(--color-arc-mid)" }} />
            <stop offset="100%" style={{ stopColor: "var(--color-forest)" }} />
          </linearGradient>
        </defs>
        <path
          d="M18,118 Q50,-2 82,118"
          fill="none"
          stroke="url(#arc-gradient-mobile)"
          strokeWidth="1.5"
          vectorEffect="non-scaling-stroke"
        />
      </svg>

      {/* Desktop: Kreisbogen durch Box (oben), Mensch (links), Tier (unten) */}
      <svg
        aria-hidden="true"
        viewBox="0 0 320 640"
        className="absolute inset-0 hidden size-full lg:block"
      >
        <defs>
          <linearGradient
            id="arc-gradient-desktop"
            gradientUnits="userSpaceOnUse"
            x1="0"
            y1="125"
            x2="0"
            y2="515"
          >
            <stop offset="0%" style={{ stopColor: "var(--color-terracotta)" }} />
            <stop offset="50%" style={{ stopColor: "var(--color-arc-mid)" }} />
            <stop offset="100%" style={{ stopColor: "var(--color-forest)" }} />
          </linearGradient>
        </defs>
        <path
          d="M160,125 A282.7,282.7 0 0 0 160,515"
          fill="none"
          stroke="url(#arc-gradient-desktop)"
          strokeWidth="1.5"
        />
      </svg>
    </>
  );
}

/** Glas-Halbrund mit den drei Hauptbereichen – Desktop rechts, Handy unten. */
export function ArcMenu() {
  return (
    <nav
      aria-label="Hauptbereiche"
      className={[
        "glass fixed inset-x-0 bottom-0 h-[200px]",
        "rounded-tl-[50%_100%] rounded-tr-[50%_100%] border-b-0",
        "lg:inset-x-auto lg:right-0 lg:top-1/2 lg:bottom-auto lg:h-[640px] lg:w-[320px] lg:-translate-y-1/2",
        "lg:rounded-tr-none lg:rounded-tl-[100%_50%] lg:rounded-bl-[100%_50%] lg:border-b lg:border-r-0",
      ].join(" ")}
    >
      <ArcLine />

      <ul>
        {arcOrder().map((item, index) => {
          const Icon = navigationIcons[item.icon];

          return (
            <li key={item.key} className={`absolute ${positionClasses[index]}`}>
              <Link
                href={item.href}
                className="focus-ring group flex -translate-x-1/2 flex-col items-center gap-2 rounded-full lg:translate-x-0 lg:flex-row lg:gap-3"
              >
                <span
                  className={`grid size-14 place-items-center rounded-full shadow-float transition-transform duration-200 group-hover:scale-105 ${toneClasses[item.tone]}`}
                >
                  <Icon className="size-6" />
                </span>
                <span className="rounded-full bg-white px-3.5 py-2 text-label-sm uppercase text-ink shadow-card">
                  {item.label}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
