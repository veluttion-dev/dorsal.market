/** Esqueleto mientras llega la página: la navegación responde al instante y nada salta al cargar. */
export function PageSkeleton({ cards = 0 }: { cards?: number }) {
  return (
    <main className="container mx-auto space-y-6 px-4 py-8" aria-busy="true">
      <div className="h-12 w-2/3 max-w-md animate-pulse rounded-lg bg-bg-elevated" />
      <div className="h-32 animate-pulse rounded-lg border-2 border-border bg-bg-card" />
      {cards > 0 ? (
        <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,17rem),1fr))] gap-5">
          {Array.from({ length: cards }, (_, index) => `card-${index}`).map((key) => (
            <div
              key={key}
              className="h-72 animate-pulse rounded-lg border-2 border-border bg-bg-card"
            />
          ))}
        </div>
      ) : (
        <div className="h-64 animate-pulse rounded-lg bg-bg-elevated" />
      )}
    </main>
  );
}
