"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

type GridPatternProps = {
  /** `lines` draws a line grid, `dots` puts a dot on every crossing. */
  variant?: "lines" | "dots";
  /** Size of one cell in px. */
  cell?: number;
  /** Colour of the cells that briefly light up. */
  glow?: string;
  /** How far the pattern reaches before it fades out, % of the box. */
  fade?: number;
  /** How many cells are lit at once. 0 turns the glow off. */
  lit?: number;
  lineColor?: string;
  className?: string;
  children?: React.ReactNode;
};

type LitCell = { id: number; col: number; row: number; key: number };

/**
 * A fine line (or dot) grid behind your content, fading out with a radial
 * mask. A few cells softly light up and go out again, placed exactly on the
 * grid. Pure CSS gradients, no dependencies; static under reduced motion.
 */
export function GridPattern({
  variant = "lines",
  cell = 48,
  glow = "var(--primary)",
  fade = 70,
  lit = 6,
  lineColor = "color-mix(in oklch, var(--foreground) 9%, transparent)",
  className,
  children,
}: GridPatternProps) {
  const boxRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [cells, setCells] = useState<LitCell[]>([]);
  const counter = useRef(0);

  // Track the box so lit cells land on the same grid the gradients draw.
  useEffect(() => {
    const box = boxRef.current;
    if (!box) return;
    const update = () =>
      setSize({ w: box.clientWidth, h: box.clientHeight });
    update();
    const observer = new ResizeObserver(update);
    observer.observe(box);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (lit <= 0) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const cols = Math.max(1, Math.floor(size.w / cell));
    const rows = Math.max(1, Math.floor(size.h / cell));
    if (size.w === 0 || size.h === 0) return;

    const lightOne = () => {
      const col = Math.floor(Math.random() * cols);
      const row = Math.floor(Math.random() * rows);
      const id = counter.current++;
      setCells((prev) => {
        const next = [...prev, { id, col, row, key: id }];
        return next.slice(-lit);
      });
      window.setTimeout(() => {
        setCells((prev) => prev.filter((item) => item.id !== id));
      }, 1800 + Math.random() * 1800);
    };

    lightOne();
    const timer = setInterval(lightOne, 700);
    return () => clearInterval(timer);
  }, [cell, lit, size.w, size.h]);

  const gridImage =
    variant === "lines"
      ? `linear-gradient(to right, ${lineColor} 1px, transparent 1px), linear-gradient(to bottom, ${lineColor} 1px, transparent 1px)`
      : `radial-gradient(circle, ${lineColor} 1.2px, transparent 1.6px)`;

  return (
    <div
      ref={boxRef}
      className={cn("pointer-events-none absolute inset-0 overflow-hidden", className)}
      aria-hidden="true"
    >
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: gridImage,
          backgroundSize: `${cell}px ${cell}px`,
          maskImage: `radial-gradient(ellipse at 50% 0%, black 0%, black ${Math.max(
            0,
            fade - 35,
          )}%, transparent ${fade}%)`,
          WebkitMaskImage: `radial-gradient(ellipse at 50% 0%, black 0%, black ${Math.max(
            0,
            fade - 35,
          )}%, transparent ${fade}%)`,
        }}
      />
      {cells.map((item) => (
        <span
          key={item.id}
          className="grid-pattern-cell absolute"
          style={{
            left: item.col * cell,
            top: item.row * cell,
            width: cell,
            height: cell,
            backgroundColor: glow,
          }}
        />
      ))}
      {children}
    </div>
  );
}
