import { ArcMenu } from "@/components/ui/ArcMenu";
import { HeroBackground } from "@/components/ui/HeroBackground";

export default function Home() {
  return (
    <main className="relative isolate min-h-dvh overflow-hidden">
      <HeroBackground
        src="/images/hero-dog.jpg"
        alt="Golden Retriever sitzt im herbstlichen Wald"
      />

      <h1 className="glass absolute left-5 top-5 rounded-full px-5 py-2 font-serif text-headline-md text-forest lg:left-12 lg:top-10">
        Tierheim Waldblick
      </h1>

      <ArcMenu />
    </main>
  );
}
