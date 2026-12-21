import Image from "next/image";
import { AuroraBackground } from "@/components/ui/effects/aurora-background";
import { GridPattern } from "@/components/ui/effects/grid-pattern";
import { LampLight } from "@/components/ui/effects/lamp-light";

type LoadingScreenProps = {
  /** Text for screen readers, e.g. "Loading page". */
  label?: string;
  className?: string;
};

/**
 * The app-wide loading screen: the LSEMS emblem and faction name on the same
 * stage the 404 page uses, with a sliding bar so the wait is visible.
 */
export function LoadingScreen({
  label = "Loading page",
  className,
}: LoadingScreenProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={label}
      className={
        "relative isolate flex min-h-[100dvh] items-center justify-center overflow-hidden bg-background p-6 " +
        (className ?? "")
      }
    >
      <AuroraBackground className="absolute inset-0 -z-10" intensity={0.35} />
      <GridPattern
        className="-z-10"
        cell={52}
        fade={85}
        lit={6}
        lineColor="color-mix(in oklch, var(--foreground) 8%, transparent)"
      />
      <LampLight
        color="var(--primary)"
        width={320}
        spread={24}
        intensity={0.65}
        className="w-full max-w-sm rounded-[1.75rem]"
      >
        <div className="w-full space-y-5 rounded-[1.75rem] border border-border/70 bg-surface p-8 text-center shadow-[inset_0_1px_0_0_color-mix(in_oklch,var(--foreground)_7%,transparent),0_36px_80px_-40px_color-mix(in_oklch,var(--primary)_55%,transparent)]">
          <div className="flex flex-col items-center gap-3">
            <span className="relative flex h-20 w-20 items-center justify-center rounded-2xl border border-primary/25 bg-[color-mix(in_oklch,var(--primary)_10%,var(--surface))] shadow-[0_0_40px_-10px_color-mix(in_oklch,var(--primary)_75%,transparent),inset_0_1px_0_0_color-mix(in_oklch,white_20%,transparent)]">
              <Image
                src="/General.png"
                alt=""
                width={56}
                height={56}
                priority
                className="h-14 w-14 object-contain"
              />
              <span
                aria-hidden="true"
                className="absolute inset-0 animate-ping rounded-2xl bg-[color-mix(in_oklch,var(--primary)_10%,var(--surface))]"
              />
            </span>
            <div>
              <p className="eyebrow text-primary/80">ECRP</p>
              <h1 className="mt-1 text-lg font-semibold tracking-tight text-foreground">
                Los Santos Emergency Services
              </h1>
              <p className="mt-1 text-xs text-muted-foreground">
                Emergency medical services operations workspace
              </p>
            </div>
          </div>

          <div className="h-1 w-full overflow-hidden rounded-full bg-surface-hover">
            <span className="loading-bar block h-full w-1/3 rounded-full bg-gradient-to-r from-primary/30 via-primary to-primary/30" />
          </div>
          <span className="sr-only">{label}…</span>
        </div>
      </LampLight>
    </div>
  );
}
