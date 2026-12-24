export default function Loading() {
  return (
    <main className="container py-12 min-h-[60vh]" aria-busy="true" aria-live="polite">
      <div className="animate-pulse space-y-6">
        <div className="h-4 w-32 rounded-full bg-stone-200" />
        <div className="h-10 w-72 rounded-xl bg-stone-200" />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="soft-card overflow-hidden">
              <div className="h-44 bg-stone-200" />
              <div className="p-4 space-y-2">
                <div className="h-3 w-20 rounded bg-stone-200" />
                <div className="h-4 w-full rounded bg-stone-200" />
                <div className="h-5 w-16 rounded bg-stone-200" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
