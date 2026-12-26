export function FieldAssignmentListSkeleton() {
  return (
    <div className="space-y-5 animate-pulse">
      {/* Filter Skeleton */}
      <div className="rounded-lg border bg-card p-4 shadow-sm">
        <div className="mb-4 h-5 w-36 rounded bg-muted" />

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <div key={index} className="space-y-2">
              <div className="h-4 w-24 rounded bg-muted" />
              <div className="h-10 w-full rounded-md bg-muted" />
            </div>
          ))}
        </div>
      </div>

      {/* Table Skeleton */}
      <div className="overflow-hidden rounded-lg border bg-card shadow-sm">
        <div className="flex items-center justify-between border-b p-4">
          <div className="space-y-2">
            <div className="h-5 w-36 rounded bg-muted" />
            <div className="h-4 w-56 rounded bg-muted" />
          </div>
          <div className="h-9 w-20 rounded bg-muted" />
        </div>

        <div className="space-y-4 p-4">
          {Array.from({ length: 5 }).map((_, index) => (
            <div
              key={index}
              className="grid grid-cols-3 gap-4 sm:grid-cols-5"
            >
              <div className="h-5 rounded bg-muted" />
              <div className="h-5 rounded bg-muted" />
              <div className="h-5 rounded bg-muted" />
              <div className="hidden h-5 rounded bg-muted sm:block" />
              <div className="hidden h-5 rounded bg-muted sm:block" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function FieldAssignmentDetailSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:justify-between">
        <div className="space-y-2">
          <div className="h-7 w-56 rounded bg-muted" />
          <div className="h-4 w-40 rounded bg-muted" />
        </div>
        <div className="h-10 w-36 rounded bg-muted" />
      </div>

      {/* Overview */}
      <div className="rounded-lg border bg-card p-6">
        <div className="mb-6 space-y-3">
          <div className="h-5 w-40 rounded bg-muted" />
          <div className="h-6 w-56 rounded bg-muted" />
        </div>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 9 }).map((_, index) => (
            <div key={index} className="space-y-2">
              <div className="h-4 w-24 rounded bg-muted" />
              <div className="h-5 w-36 rounded bg-muted" />
            </div>
          ))}
        </div>
      </div>

      {/* Progress and members */}
      <div className="space-y-3 rounded-lg border bg-card p-6">
        <div className="h-5 w-40 rounded bg-muted" />
        <div className="h-3 w-full rounded-full bg-muted" />
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="h-20 rounded bg-muted" />
          ))}
        </div>
      </div>

      <div className="rounded-lg border bg-card p-6">
        <div className="mb-5 h-5 w-40 rounded bg-muted" />
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, index) => (
            <div key={index} className="h-12 rounded bg-muted" />
          ))}
        </div>
      </div>
    </div>
  );
}
