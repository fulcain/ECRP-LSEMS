"use client";

import { useTheme } from "next-themes";
import { useCallback, useEffect, useRef, useState } from "react";
import { Moon, Sun } from "lucide-react";
import { cn } from "@/lib/utils";
import { gsap } from "gsap";

/**
 * Dark/light switch with a circular colour-reveal that starts at the icon.
 *
 * Clicking grows a circle from the toggle button. Where the circle passes,
 * the page underneath is colour-inverted (`backdrop-filter: invert`), so a
 * component snaps to the opposite colour the moment the circle reaches it.
 * Once the circle covers the viewport the real theme is flipped and the
 * inversion is dropped at the same instant, so nothing flashes back to the
 * old colours.
 */
export function ThemeToggle({ className }: { className?: string }) {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [transitioning, setTransitioning] = useState(false);
  const prefersReducedMotion =
    typeof matchMedia !== "undefined" &&
    matchMedia("(prefers-reduced-motion: reduce)").matches;

  const btnRef = useRef<HTMLButtonElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const circleRef = useRef<HTMLDivElement>(null);

  useEffect(() => setMounted(true), []);

  const isDark = mounted && resolvedTheme === "dark";

  const handleClick = useCallback(() => {
    if (transitioning || !mounted) return;
    const btn = btnRef.current;
    const circle = circleRef.current;
    const overlay = overlayRef.current;
    if (!btn || !circle || !overlay) return;

    // No animation: just flip the theme.
    if (prefersReducedMotion) {
      setTheme(isDark ? "light" : "dark");
      return;
    }

    setTransitioning(true);
    overlay.classList.remove("hidden");

    const rect = btn.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    // Radius that guarantees the circle covers the whole viewport from this point.
    const cover = Math.max(
      Math.hypot(cx, cy),
      Math.hypot(cx, window.innerWidth - cx),
      Math.hypot(window.innerHeight - cy, cy),
      Math.hypot(window.innerHeight - cy, window.innerWidth - cx),
    );

    gsap.set(circle, {
      x: cx,
      y: cy,
      width: 0,
      height: 0,
      opacity: 1,
    });

    gsap
      .timeline()
      // 1. Grow from the icon, inverting everything the circle passes over.
      .to(circle, {
        x: cx - cover,
        y: cy - cover,
        width: cover * 2,
        height: cover * 2,
        duration: 0.5,
        ease: "power2.inOut",
      })
      // 2. Fully covered: flip the real theme and drop the inversion in the
      //    same instant, so the new theme shows through without flashing.
      .call(() => {
        setTheme(isDark ? "light" : "dark");
        circle.style.backdropFilter = "none";
        circle.style.background = "transparent";
        overlay.classList.add("hidden");
        setTransitioning(false);
      });
  }, [isDark, transitioning, mounted, prefersReducedMotion, setTheme]);

  return (
    <>
      <button
        ref={btnRef}
        type="button"
        onClick={handleClick}
        className={cn(
          "rounded-lg p-2 text-muted-foreground transition-colors hover:bg-surface-hover hover:text-foreground",
          className,
        )}
        aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
        title={isDark ? "Switch to light theme" : "Switch to dark theme"}
        disabled={!mounted || transitioning}
      >
        {mounted ? (
          isDark ? (
            <Sun className="h-4 w-4" />
          ) : (
            <Moon className="h-4 w-4" />
          )
        ) : (
          <span className="block h-4 w-4" />
        )}
      </button>
      {/* Covers the whole viewport during the wipe; pointer-events pass through. */}
      <div
        ref={overlayRef}
        className={cn(
          "fixed inset-0 z-[100] pointer-events-none",
          transitioning ? "" : "hidden",
        )}
      >
        <div
          ref={circleRef}
          className={cn(
            "absolute left-0 top-0 rounded-full backdrop-filter backdrop-invert bg-black/5",
            "will-change-[transform,width,height]",
          )}
        />
      </div>
    </>
  );
}
