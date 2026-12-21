"use client";

import { useRef } from "react";
import { cn } from "@/lib/utils";

type SpotlightCardProps = React.ComponentProps<"div"> & {
  /** Radius of the light that follows the pointer, in px. */
  glowSize?: number;
  /** Strength of the faint spotlight on the card face (0 to 1). */
  spotlight?: number;
  /** Colour of the light on the border. */
  color?: string;
};

/**
 * A card whose hairline border catches a light that follows the pointer, with
 * a faint spotlight on its face. Keyboard focus lights it too. Pure CSS masks
 * with one pointer listener, no canvas, no extra packages.
 */
export function SpotlightCard({
  glowSize = 220,
  spotlight = 0.06,
  color = "var(--primary)",
  className,
  children,
  onPointerMove,
  ...props
}: SpotlightCardProps) {
  const ref = useRef<HTMLDivElement>(null);

  return (
    <div
      ref={ref}
      onPointerMove={(event) => {
        const node = ref.current;
        if (node) {
          const rect = node.getBoundingClientRect();
          node.style.setProperty("--spot-x", `${event.clientX - rect.left}px`);
          node.style.setProperty("--spot-y", `${event.clientY - rect.top}px`);
        }
        onPointerMove?.(event);
      }}
      className={cn("spotlight-card group/spotlight relative", className)}
      style={
        {
          "--spot-size": `${glowSize}px`,
          "--spot-color": color,
          "--spot-alpha": spotlight,
        } as React.CSSProperties
      }
      {...props}
    >
      <span aria-hidden="true" className="spotlight-card-border" />
      <span aria-hidden="true" className="spotlight-card-face" />
      <div className="relative z-10 h-full">{children}</div>
    </div>
  );
}
