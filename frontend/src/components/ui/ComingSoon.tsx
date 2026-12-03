type ComingSoonProps = {
  title: string;
};

/** Platzhalter für Bereiche, die noch gebaut werden. */
export function ComingSoon({ title }: ComingSoonProps) {
  return (
    <section className="mx-auto w-full max-w-xl rounded-md bg-surface p-10 text-center shadow-card">
      <h1 className="font-serif text-display-mobile text-forest lg:text-display">
        {title}
      </h1>
      <p className="mt-4 inline-block rounded-full bg-ochre/20 px-4 py-1.5 text-label-sm uppercase text-ink">
        Kommt bald
      </p>
      <p className="mt-6 text-body-md text-ink-muted">
        Dieser Bereich ist in Arbeit.
      </p>
    </section>
  );
}
