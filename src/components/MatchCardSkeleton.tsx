export function MatchCardSkeleton() {
  return (
    <div
      className="rounded-xl p-4 border"
      style={{ background: "var(--bg-surface)", borderColor: "var(--border-color)" }}
    >
      <div
        className="h-4 w-16 rounded-full mb-3"
        style={{ background: "var(--skeleton-bg)", animation: "skeleton-shimmer 1.4s ease-in-out infinite" }}
      />
      <div
        className="h-4 w-3/4 rounded mb-2.5"
        style={{ background: "var(--skeleton-bg)", animation: "skeleton-shimmer 1.4s ease-in-out infinite" }}
      />
      <div
        className="h-4 w-1/2 rounded mb-3"
        style={{ background: "var(--skeleton-bg)", animation: "skeleton-shimmer 1.4s ease-in-out infinite" }}
      />
      <div
        className="h-3 w-2/3 rounded"
        style={{ background: "var(--skeleton-bg)", animation: "skeleton-shimmer 1.4s ease-in-out infinite" }}
      />
    </div>
  );
}