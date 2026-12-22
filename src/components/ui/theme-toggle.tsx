"use client";

import { useTheme } from "next-themes";
import { useCallback, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { Moon, Sun } from "lucide-react";
import { cn } from "@/lib/utils";

type ViewTransitionDocument = Document & {
  startViewTransition?: (update: () => void) => { finished: Promise<void> };
};

/**
 * Dark/light switch.
 *
 * Uses the View Transition API: the browser snapshots the old page, we flip
 * the theme, and globals.css clips the new snapshot to a circle that grows
 * from this button to cover the viewport. Browsers without View Transitions
 * (or reduced motion) get an instant swap.
 */
export function ThemeToggle({ className }: { className?: string }) {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const btnRef = useRef<HTMLButtonElement>(null);
  const animatingRef = useRef(false);

  useEffect(() => setMounted(true), []);

  const isDark = mounted && resolvedTheme === "dark";

  const handleClick = useCallback(() => {
    if (!mounted || animatingRef.current) return;
    const next = isDark ? "light" : "dark";
    const root = document.documentElement;
    const doc = document as ViewTransitionDocument;
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (!doc.startViewTransition || reduceMotion || !btnRef.current) {
      setTheme(next);
      return;
    }

    const rect = btnRef.current.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    // Radius that reaches the farthest viewport corner from the button.
    const radius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y),
    );

    animatingRef.current = true;
    root.style.setProperty("--theme-toggle-x", `${x}px`);
    root.style.setProperty("--theme-toggle-y", `${y}px`);
    root.style.setProperty("--theme-toggle-r", `${radius}px`);

    const transition = doc.startViewTransition(() => {
      // Flip the DOM inside the update so the new snapshot already shows it.
      root.classList.remove("light", "dark");
      root.classList.add(next);
      root.style.colorScheme = next;
      flushSync(() => setTheme(next));
    });

    transition.finished
      .catch(() => {})
      .finally(() => {
        root.style.removeProperty("--theme-toggle-x");
        root.style.removeProperty("--theme-toggle-y");
        root.style.removeProperty("--theme-toggle-r");
        animatingRef.current = false;
      });
  }, [isDark, mounted, setTheme]);

  return (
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
      disabled={!mounted}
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
  );
}
