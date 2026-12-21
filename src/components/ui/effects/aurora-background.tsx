import { cn } from "@/lib/utils";

type AuroraBackgroundProps = {
  colors?: readonly [string, string, string, string];
  /** Pace of the sway; higher is faster. */
  speed?: number;
  /** Width of each curtain, as a share of the whole. */
  width?: number;
  /** Brightness of the light. */
  intensity?: number;
  className?: string;
};

/**
 * Tall soft curtains of light swaying at different paces, fading toward the
 * bottom like the northern lights. Pure CSS transforms on a few gradient
 * layers, no blur filter, no canvas. Holds still under reduced motion.
 */
export function AuroraBackground({
  colors = ["#22d3ee", "#34d399", "#818cf8", "#c084fc"],
  speed = 1,
  width = 0.2,
  intensity = 0.75,
  className,
}: AuroraBackgroundProps) {
  const duration = 18 / Math.max(0.2, speed);
  return (
    <div
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute inset-0 overflow-hidden",
        className,
      )}
      style={{ opacity: intensity }}
    >
      {colors.map((color, index) => (
        <span
          key={`${color}-${index}`}
          className="aurora-curtain"
          style={
            {
              "--aurora-color": color,
              "--aurora-width": `${width * 100}%`,
              "--aurora-duration": `${duration + index * 3}s`,
              "--aurora-delay": `${-index * 4}s`,
              left: `${index * 22 - 8}%`,
              animationDuration: `${duration + index * 3}s`,
              animationDelay: `${-index * 4}s`,
            } as React.CSSProperties
          }
        />
      ))}
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-background" />
    </div>
  );
}
