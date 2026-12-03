import type { Metadata } from "next";
import { ComingSoon } from "@/components/ui/ComingSoon";
import { navigationItem } from "@/lib/navigation";

const { label } = navigationItem("humans");

export const metadata: Metadata = { title: label };

export default function HumansPage() {
  return <ComingSoon title={label} />;
}
