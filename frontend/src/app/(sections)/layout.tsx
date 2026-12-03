import { TopNav } from "@/components/ui/TopNav";

/** Gemeinsames Layout aller Bereichsseiten (Tier, Box, Mensch). */
export default function SectionsLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <TopNav />
      <main className="mx-auto flex w-full max-w-[1200px] flex-1 flex-col px-5 pt-10 pb-28 lg:px-12 lg:pb-16">
        {children}
      </main>
    </>
  );
}
