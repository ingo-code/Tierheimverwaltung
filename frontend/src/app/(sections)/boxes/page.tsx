import type { Metadata } from "next";
import { ComingSoon } from "@/components/ui/ComingSoon";
import { navigationItem } from "@/lib/navigation";

const { label } = navigationItem("boxes");

export const metadata: Metadata = { title: label };

export default function BoxesPage() {
  return <ComingSoon title={label} />;
}
