import Image from "next/image";
import { rankInsigniaFor } from "@/app/constants/general/ranks";
import { cn } from "@/lib/utils";

type RankInsigniaProps = {
  /** The rank name, alias or short label. */
  rank: string | null | undefined;
  /** Shrink to fit these bounds while keeping the declared aspect ratio. */
  maxWidth?: number;
  maxHeight?: number;
  /**
   * Fit every insignia into one box of `maxWidth` x `maxHeight`. Wide pieces
   * letterbox and tall pieces shrink, so a line of ranks reads at one size.
   */
  fit?: boolean;
  /** Fit the box to text: this many `em` tall, 1.5 times wider. */
  sizeEm?: number;
  className?: string;
};

/**
 * The rank's insignia, read from the ladder in
 * `app/constants/general/ranks.ts`.
 */
export function RankInsignia({
  rank,
  maxWidth,
  maxHeight,
  fit = false,
  sizeEm,
  className,
}: RankInsigniaProps) {
  const insignia = rankInsigniaFor(rank);
  if (!insignia) return null;

  let { width, height } = insignia;
  if (sizeEm) {
    return (
      <Image
        src={insignia.src}
        alt=""
        width={insignia.width}
        height={insignia.height}
        unoptimized
        className={cn("shrink-0 object-contain", className)}
        style={{ width: `${sizeEm * 1.5}em`, height: `${sizeEm}em` }}
      />
    );
  }
  if (fit) {
    width = maxWidth ?? Math.min(width, maxHeight ?? width);
    height = maxHeight ?? height;
  } else {
    const scale = Math.min(
      1,
      maxWidth ? maxWidth / width : 1,
      maxHeight ? maxHeight / height : 1,
    );
    width = Math.max(1, Math.round(width * scale));
    height = Math.max(1, Math.round(height * scale));
  }

  return (
    <Image
      src={insignia.src}
      alt=""
      width={width}
      height={height}
      unoptimized
      className={cn("shrink-0 object-contain", className)}
      style={{ width, height }}
    />
  );
}
