import Image from "next/image";

type HeroBackgroundProps = {
  src: string;
  alt: string;
};

/** Vollflächiges Hintergrundbild; der Eltern-Container muss positioniert sein. */
export function HeroBackground({ src, alt }: HeroBackgroundProps) {
  return (
    <div className="absolute inset-0 -z-10">
      <Image
        src={src}
        alt={alt}
        fill
        sizes="100vw"
        loading="eager"
        fetchPriority="high"
        className="object-cover object-[68%_center]"
      />
    </div>
  );
}
