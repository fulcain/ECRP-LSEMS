import { LoaderCircle } from "lucide-react";
import { cn } from "@/lib/utils";

type LoadingStateProps = {
  /** Text under the animation, e.g. "Loading division paperwork". */
  label?: string;
  /** Number of placeholder cards drawn under the header skeleton. */
  cards?: number;
  className?: string;
};

/**
 * The loading view for a page section that is still fetching its data.
 * A pulsing header bar and a grid of shimmering cards stand in for the
 * content, with a spinner and label so the state is never just grey text.
 */
export function LoadingState({
  label = "Loading",
  cards = 6,
  className,
}: LoadingStateProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={label}
      className={cn("space-y-4", className)}
    >
      <div className="flex items-center gap-3">
        <span className="relative flex h-8 w-8 items-center justify-center rounded-xl border border-primary/25 bg-[color-mix(in_oklch,var(--primary)_10%,var(--surface))] text-primary">
          <LoaderCircle className="h-4 w-4 animate-spin" />
          <span className="absolute inset-0 animate-ping rounded-xl bg-[color-mix(in_oklch,var(--primary)_10%,var(--surface))]" />
        </span>
        <div className="min-w-0 flex-1 space-y-1.5">
          <div className="skeleton-shimmer h-3 w-40 rounded-full bg-surface-raised" />
          <div className="skeleton-shimmer h-2.5 w-64 max-w-full rounded-full bg-surface-raised" />
        </div>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: cards }).map((_, index) => (
          <div
            key={index}
            className="flex items-start gap-3 rounded-2xl border border-border/60 bg-surface p-4 backdrop-blur-xl"
          >
            <div className="skeleton-shimmer h-9 w-9 shrink-0 rounded-lg bg-surface-raised" />
            <div className="min-w-0 flex-1 space-y-2">
              <div className="skeleton-shimmer h-3 w-2/3 rounded-full bg-surface-raised" />
              <div className="skeleton-shimmer h-2.5 w-full rounded-full bg-surface-raised" />
              <div className="skeleton-shimmer h-2.5 w-4/5 rounded-full bg-surface-raised" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
