import type { Metadata } from "next";
import { ComingSoon } from "@/components/ui/ComingSoon";
import { navigationItem } from "@/lib/navigation";

const { label } = navigationItem("animals");

export const metadata: Metadata = { title: label };

export default function AnimalsPage() {
  return <ComingSoon title={label} />;
}
