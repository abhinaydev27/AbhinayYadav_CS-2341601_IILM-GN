// Reusable loading skeleton for cards and lists
export function QuizCardSkeleton() {
  return (
    <div className="glass-card p-5 animate-pulse">
      {/* Thumbnail */}
      <div className="w-full h-36 rounded-xl bg-white/10 shimmer mb-4" />
      {/* Badge row */}
      <div className="flex gap-2 mb-3">
        <div className="h-5 w-16 rounded-full bg-white/10 shimmer" />
        <div className="h-5 w-14 rounded-full bg-white/10 shimmer" />
      </div>
      {/* Title */}
      <div className="h-5 w-3/4 rounded-lg bg-white/10 shimmer mb-2" />
      <div className="h-4 w-full rounded-lg bg-white/10 shimmer mb-4" />
      {/* Stats */}
      <div className="flex gap-4">
        <div className="h-4 w-16 rounded bg-white/10 shimmer" />
        <div className="h-4 w-16 rounded bg-white/10 shimmer" />
      </div>
    </div>
  );
}

export function StatCardSkeleton() {
  return (
    <div className="glass-card p-5 animate-pulse">
      <div className="flex items-center justify-between mb-4">
        <div className="w-10 h-10 rounded-xl bg-white/10 shimmer" />
        <div className="h-4 w-20 rounded bg-white/10 shimmer" />
      </div>
      <div className="h-8 w-24 rounded-lg bg-white/10 shimmer mb-2" />
      <div className="h-4 w-32 rounded bg-white/10 shimmer" />
    </div>
  );
}

export function TableRowSkeleton({ rows = 5 }) {
  return (
    <>
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="flex items-center gap-4 p-4 animate-pulse">
          <div className="w-8 h-8 rounded-full bg-white/10 shimmer" />
          <div className="w-10 h-10 rounded-full bg-white/10 shimmer" />
          <div className="flex-1 space-y-2">
            <div className="h-4 w-32 rounded bg-white/10 shimmer" />
            <div className="h-3 w-20 rounded bg-white/10 shimmer" />
          </div>
          <div className="h-4 w-16 rounded bg-white/10 shimmer" />
        </div>
      ))}
    </>
  );
}
