// app/products/[id]/loading.tsx
export default function Loading() {
  return (
    <main aria-busy="true" className="max-w-7xl mx-auto px-4 py-12">
      <div className="mb-6">
        <div className="text-primary text-sm font-medium mb-2 animate-pulse w-32 h-4 bg-neutral-200 rounded" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
        {/* Image skeleton */}
        <div className="bg-neutral-100 rounded-lg h-96 flex items-center justify-center overflow-hidden">
          <div className="w-full h-full bg-neutral-200 animate-pulse" />
        </div>

        {/* Details skeleton */}
        <div className="space-y-6">
          <div className="space-y-4">
            <div className="h-6 bg-neutral-200 rounded w-40 animate-pulse" />
            <div className="h-10 bg-neutral-200 rounded w-3/4 animate-pulse" />
            <div className="h-4 bg-neutral-200 rounded w-full animate-pulse" />
            <div className="h-4 bg-neutral-200 rounded w-5/6 animate-pulse" />
          </div>

          <div className="flex items-center gap-2">
            <div className="flex gap-1">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="w-4 h-4 rounded bg-neutral-200 animate-pulse" />
              ))}
            </div>
            <div className="h-4 bg-neutral-200 rounded w-24 animate-pulse" />
          </div>

          <div className="h-10 bg-neutral-200 rounded w-40 animate-pulse" />

          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-neutral-200 animate-pulse" />
            <div className="h-4 bg-neutral-200 rounded w-32 animate-pulse" />
          </div>

          <div className="space-y-3">
            <div className="h-10 bg-neutral-200 rounded w-full animate-pulse" />
            <div className="h-10 bg-neutral-200 rounded w-full animate-pulse" />
          </div>

          <div className="border-t border-border pt-6 space-y-3">
            <div className="h-5 bg-neutral-200 rounded w-32 animate-pulse" />
            <div className="h-4 bg-neutral-200 rounded w-full animate-pulse" />
            <div className="h-4 bg-neutral-200 rounded w-5/6 animate-pulse" />
          </div>
        </div>
      </div>

      <div className="mt-12 pt-12 border-t border-border">
        <div className="h-8 bg-neutral-200 rounded w-40 animate-pulse mb-4" />
        <div className="space-y-2">
          <div className="h-4 bg-neutral-200 rounded w-full animate-pulse" />
          <div className="h-4 bg-neutral-200 rounded w-3/4 animate-pulse" />
        </div>
      </div>
    </main>
  )
}
