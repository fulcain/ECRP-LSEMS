"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

type InteractiveDotGridProps = {
  /** Distance between dots in px. */
  gap?: number;
  /** Dot radius at rest, in px. */
  dotSize?: number;
  /** How far the pointer reaches, in px. */
  radius?: number;
  /** How far dots move away from the pointer, in px. */
  push?: number;
  /** Dots at rest. */
  color?: string;
  /** Dots near the pointer. */
  activeColor?: string;
  className?: string;
};

type Ripple = { x: number; y: number; r: number; alpha: number };

/**
 * A calm dot grid on one canvas. Dots near the pointer swell, take the accent
 * colour and shy away from it, then spring back into line. A click sends a
 * ripple through the grid. It sleeps when idle and off-screen, and shows a
 * still grid under reduced motion.
 */
export function InteractiveDotGrid({
  gap = 26,
  dotSize = 1.4,
  radius = 140,
  push = 14,
  color = "color-mix(in oklch, var(--foreground) 16%, transparent)",
  activeColor = "var(--primary)",
  className,
}: InteractiveDotGridProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let width = 0;
    let height = 0;
    let cols = 0;
    let rows = 0;
    let offsets = new Float32Array(0);
    let velocities = new Float32Array(0);
    let accel = new Float32Array(0);
    const ripples: Ripple[] = [];
    const pointer = { x: -9999, y: -9999, active: false };
    let raf = 0;
    let lastTime = 0;
    let visible = true;

    // Resolve CSS colour strings through the canvas parser so tokens work.
    const resolveColor = (value: string) => {
      const probe = document.createElement("span");
      probe.style.color = value;
      probe.style.display = "none";
      document.body.appendChild(probe);
      const computed = getComputedStyle(probe).color;
      probe.remove();
      return computed || value;
    };
    let restColor = resolveColor(color);
    let glowColor = resolveColor(activeColor);

    const build = () => {
      const rect = canvas.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      restColor = resolveColor(color);
      glowColor = resolveColor(activeColor);
      cols = Math.ceil(width / gap) + 2;
      rows = Math.ceil(height / gap) + 2;
      const count = cols * rows;
      offsets = new Float32Array(count * 2);
      velocities = new Float32Array(count * 2);
      accel = new Float32Array(count * 2);
    };

    const draw = (time: number) => {
      const dt = Math.min(32, lastTime === 0 ? 16 : time - lastTime);
      lastTime = time;
      const step = dt / 16.666;
      ctx.clearRect(0, 0, width, height);

      // Update ripples.
      for (let i = ripples.length - 1; i >= 0; i -= 1) {
        const ripple = ripples[i];
        ripple.r += 6 * step;
        ripple.alpha -= 0.012 * step;
        if (ripple.alpha <= 0) ripples.splice(i, 1);
      }

      let moving = false;
      for (let row = 0; row < rows; row += 1) {
        const baseY = row * gap - gap;
        for (let col = 0; col < cols; col += 1) {
          const baseX = col * gap - gap;
          const index = (row * cols + col) * 2;

          let targetX = 0;
          let targetY = 0;
          let energy = 0;
          if (pointer.active) {
            const dx = baseX + offsets[index] - pointer.x;
            const dy = baseY + offsets[index + 1] - pointer.y;
            const dist = Math.hypot(dx, dy);
            if (dist < radius) {
              const force = 1 - dist / radius;
              const safeDist = dist || 1;
              targetX = (dx / safeDist) * push * force;
              targetY = (dy / safeDist) * push * force;
              energy = force;
            }
          }
          for (let r = 0; r < ripples.length; r += 1) {
            const ripple = ripples[r];
            const baseDist = Math.hypot(baseX - ripple.x, baseY - ripple.y);
            const band = Math.abs(baseDist - ripple.r);
            if (band < 26) {
              const hit = (1 - band / 26) * ripple.alpha;
              energy = Math.max(energy, hit);
              const dx = baseX - ripple.x;
              const dy = baseY - ripple.y;
              const safe = Math.hypot(dx, dy) || 1;
              targetX += (dx / safe) * push * 0.6 * hit;
              targetY += (dy / safe) * push * 0.6 * hit;
            }
          }

          // Damped spring back to the grid position.
          accel[index] = (targetX - offsets[index]) * 0.14;
          accel[index + 1] = (targetY - offsets[index + 1]) * 0.14;
          velocities[index] = (velocities[index] + accel[index]) * 0.82;
          velocities[index + 1] =
            (velocities[index + 1] + accel[index + 1]) * 0.82;
          offsets[index] += velocities[index] * step;
          offsets[index + 1] += velocities[index + 1] * step;
          if (
            Math.abs(offsets[index]) > 0.02 ||
            Math.abs(offsets[index + 1]) > 0.02 ||
            Math.abs(velocities[index]) > 0.02 ||
            Math.abs(velocities[index + 1]) > 0.02
          ) {
            moving = true;
          }

          const x = baseX + offsets[index];
          const y = baseY + offsets[index + 1];
          const clamped = Math.min(1, energy);
          ctx.fillStyle = clamped > 0.02 ? glowColor : restColor;
          ctx.globalAlpha = clamped > 0.02 ? 0.35 + clamped * 0.65 : 1;
          ctx.beginPath();
          ctx.arc(x, y, dotSize * (1 + clamped * 1.3), 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;

      if (moving || ripples.length > 0 || pointer.active) {
        raf = requestAnimationFrame(draw);
      } else {
        raf = 0;
        lastTime = 0;
      }
    };

    const wake = () => {
      if (raf || !visible || reduceMotion.matches) return;
      lastTime = 0;
      raf = requestAnimationFrame(draw);
    };

    const drawStill = () => {
      cancelAnimationFrame(raf);
      raf = 0;
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = restColor;
      for (let row = 0; row < rows; row += 1) {
        for (let col = 0; col < cols; col += 1) {
          ctx.beginPath();
          ctx.arc(col * gap - gap, row * gap - gap, dotSize, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    };

    const onPointerMove = (event: PointerEvent) => {
      pointer.x = event.clientX;
      pointer.y = event.clientY;
      pointer.active = true;
      wake();
    };
    const onPointerLeave = () => {
      pointer.active = false;
      wake();
    };
    const onPointerDown = (event: PointerEvent) => {
      if (ripples.length > 8) ripples.shift();
      ripples.push({ x: event.clientX, y: event.clientY, r: 0, alpha: 0.9 });
      wake();
    };
    const onResize = () => {
      build();
      if (reduceMotion.matches) drawStill();
      else {
        drawStill();
      }
    };
    const onMotionChange = () => {
      if (reduceMotion.matches) drawStill();
      else wake();
    };

    build();
    drawStill();
    if (!reduceMotion.matches) {
      wake();
    }

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    document.addEventListener("pointerleave", onPointerLeave);
    window.addEventListener("resize", onResize);
    reduceMotion.addEventListener("change", onMotionChange);

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) {
        if (reduceMotion.matches) drawStill();
        else wake();
      } else {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    });
    observer.observe(canvas);

    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("pointerleave", onPointerLeave);
      window.removeEventListener("resize", onResize);
      reduceMotion.removeEventListener("change", onMotionChange);
    };
  }, [gap, dotSize, radius, push, color, activeColor]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={cn("pointer-events-none fixed inset-0 h-full w-full", className)}
    />
  );
}
