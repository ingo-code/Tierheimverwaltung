import Link from "next/link";
import { navigationIcons } from "@/components/icons";
import { type NavigationKey, navigationItems } from "@/lib/navigation";

type NavLinksProps = {
  activeKey?: NavigationKey;
};

/** Reine Darstellung der Bereichs-Links; der aktive Bereich kommt von außen. */
export function NavLinks({ activeKey }: NavLinksProps) {
  return (
    <ul className="flex items-center justify-around gap-1 lg:justify-end">
      {navigationItems.map((item) => {
        const Icon = navigationIcons[item.icon];
        const isActive = item.key === activeKey;

        return (
          <li key={item.key}>
            <Link
              href={item.href}
              aria-current={isActive ? "page" : undefined}
              className={[
                "focus-ring flex min-h-12 items-center gap-2 rounded-full px-4 text-label-md transition-colors",
                isActive
                  ? "bg-forest text-white"
                  : "text-ink hover:bg-forest/8",
              ].join(" ")}
            >
              <Icon className="size-4" />
              {item.label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
