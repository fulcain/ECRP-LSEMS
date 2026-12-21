import { cn } from "@/lib/utils";

type BorderBeamProps = React.ComponentProps<"div"> & {
  /** Seconds per lap. */
  duration?: number;
  /** Seconds before it starts, to set several cards apart. */
  delay?: number;
  /** Thickness of the beam, in px. */
  width?: number;
  /** Run anticlockwise. */
  reverse?: boolean;
  /** Colour of the beam's head. */
  color?: string;
  /** Colour of the beam's tail. */
  colorTo?: string;
};

/**
 * A short beam of light runs round the card's border, fading into a soft tail.
 * Pure CSS: a masked conic gradient that spins behind the card's border. Stays
 * still under reduced motion.
 */
export function BorderBeam({
  duration = 6,
  delay = 0,
  width = 1.5,
  reverse = false,
  color = "var(--primary)",
  colorTo = "var(--info)",
  className,
  children,
  ...props
}: BorderBeamProps) {
  return (
    <div className={cn("border-beam relative overflow-hidden rounded-[inherit]", className)} {...props}>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 aspect-square w-[200%] max-w-none -translate-x-1/2 -translate-y-1/2"
        style={
          {
            background: `conic-gradient(from 0deg, transparent 0deg, transparent 250deg, ${colorTo} 310deg, ${color} 350deg, transparent 360deg)`,
            padding: width,
            WebkitMask:
              "linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)",
            WebkitMaskComposite: "xor",
            maskComposite: "exclude",
            animation: `border-beam-spin ${duration}s linear ${delay}s infinite`,
            animationDirection: reverse ? "reverse" : "normal",
          } as React.CSSProperties
        }
      />
      <div className="relative">{children}</div>
    </div>
  );
}
