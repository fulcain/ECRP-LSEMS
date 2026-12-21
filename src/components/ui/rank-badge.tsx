import type { ReactNode } from "react";
import { rankColorFor } from "@/app/constants/general/ranks";
import { RankInsignia } from "@/components/ui/rank-insignia";
import { cn } from "@/lib/utils";

type RankBadgeProps = {
  /** The rank name, alias or short label to colour. */
  rank: string | null | undefined;
  /** Text shown when the rank is empty, e.g. "Rank not detected". */
  fallback?: string;
  /** An optional icon shown before the label. */
  icon?: ReactNode;
  className?: string;
};

/**
 * A rank label that wears the rank's own colour, read from the ladder in
 * `app/constants/general/ranks.ts`. It is plain text in that colour with the
 * insignia one `em` tall, so the icon always matches the text beside it.
 */
export function RankBadge({
  rank,
  fallback = "Rank not detected",
  icon,
  className,
}: RankBadgeProps) {
  const color = rankColorFor(rank);
  const label = rank || fallback;

  if (!color) {
    return (
      <span
        className={cn(
          "inline-flex max-w-full items-center gap-[3px] font-medium leading-none text-muted-foreground",
          className,
        )}
      >
        {icon}
        <span className="truncate">{label}</span>
      </span>
    );
  }

  return (
    <span
      className={cn(
        "inline-flex max-w-full items-center gap-[3px] font-medium leading-none",
        className,
      )}
      style={{
        color: `color-mix(in oklch, ${color} 78%, var(--foreground))`,
      }}
    >
      {icon}
      <RankInsignia rank={rank} sizeEm={1} />
      <span className="truncate">{label}</span>
    </span>
  );
}
