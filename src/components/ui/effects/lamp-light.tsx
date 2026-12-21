"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

type LampLightProps = {
  /** The light's colour. */
  color?: string;
  /** Width of the bar in px. */
  width?: number;
  /** Half-angle of the cone in degrees. */
  spread?: number;
  /** Brightness of the cone and glow. */
  intensity?: number;
  /** Seconds for the light to open. */
  duration?: number;
  /** Distance from the top to the bar in px. */
  top?: number;
  /** Open again every time the section scrolls back into view. */
  replay?: boolean;
  className?: string;
  children?: React.ReactNode;
};

/**
 * A bright bar near the top throws a soft cone of light down onto the content.
 * When the section scrolls into view the bar draws out from the middle, the
 * cone opens beneath it and the content fades up into the light. Under reduced
 * motion it is simply lit. No dependencies, no canvas.
 */
export function LampLight({
  color = "var(--primary)",
  width = 420,
  spread = 26,
  intensity = 0.75,
  duration = 1.2,
  top = 0,
  replay = false,
  className,
  children,
}: LampLightProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [lit, setLit] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setLit(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setLit(true);
          if (!replay) observer.disconnect();
        } else if (replay) {
          setLit(false);
        }
      },
      { threshold: 0.25 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [replay]);

  const coneSize = Math.tan((spread * Math.PI) / 180) * 100;

  return (
    <div ref={ref} className={cn("relative overflow-hidden", className)}>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background: `radial-gradient(ellipse 70% 60% at 50% 0%, color-mix(in oklch, ${color} 18%, transparent), transparent 70%)`,
          opacity: lit ? intensity : 0,
          transition: `opacity ${duration}s ease-out`,
        }}
      />
      <div
        aria-hidden="true"
        className="lamp-cone pointer-events-none absolute left-1/2 -translate-x-1/2"
        style={{
          top,
          width: `${coneSize * 2}%`,
          height: "110%",
          background: `conic-gradient(from ${180 - spread}deg at 50% 0%, transparent 0deg, ${color} ${spread * 0.35}deg, ${color} ${spread}deg, transparent ${spread * 1.55}deg)`,
          maskImage: "linear-gradient(to bottom, black 0%, transparent 82%)",
          WebkitMaskImage: "linear-gradient(to bottom, black 0%, transparent 82%)",
          opacity: lit ? intensity * 0.22 : 0,
          transform: `translateX(-50%) scaleY(${lit ? 1 : 0.4})`,
          transformOrigin: "50% 0%",
          transition: `opacity ${duration}s ease-out, transform ${duration}s cubic-bezier(0.22, 1, 0.36, 1)`,
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 h-[2px] -translate-x-1/2 rounded-full"
        style={{
          top,
          width,
          maxWidth: "70%",
          background: `linear-gradient(90deg, transparent, ${color} 20%, color-mix(in oklch, ${color} 55%, white) 50%, ${color} 80%, transparent)`,
          boxShadow: `0 0 24px 6px color-mix(in oklch, ${color} 40%, transparent)`,
          transform: `translateX(-50%) scaleX(${lit ? 1 : 0})`,
          transition: `transform ${duration}s cubic-bezier(0.22, 1, 0.36, 1)`,
        }}
      />
      <div
        className="relative"
        style={{
          opacity: lit ? 1 : 0,
          transform: lit ? "translateY(0)" : "translateY(10px)",
          transition: `opacity ${duration * 0.8}s ease-out ${
            duration * 0.3
          }s, transform ${duration * 0.8}s ease-out ${duration * 0.3}s`,
        }}
      >
        {children}
      </div>
    </div>
  );
}
