import { cn } from "@/lib/utils";
import Image from "next/image";
import { GridPattern } from "@/components/ui/effects/grid-pattern";
import { LampLight } from "@/components/ui/effects/lamp-light";

type PageHeaderProps = {
  title: string;
  subtitle?: string;
  /**
   * Small line above the title. Same wording on every page by default; a
   * division workspace passes its emblem and name instead of a string.
   */
  eyebrow?: React.ReactNode;
  /** Department or division mark shown beside the heading. */
  mark?: React.ReactNode;
  /**
   * Primary page actions, rendered on the right on wide screens and stacked
   * under the title otherwise. A page-level action belongs here rather than
   * floating somewhere in the body, so it is always in the same place.
   */
  actions?: React.ReactNode;
  className?: string;
};

/**
 * The one page heading in the app: every route renders exactly one of these,
 * directly inside `PageContainer` and above anything else on the page (tabs
 * included), so a title always sits in the same place at the same size.
 *
 * Left-aligned on purpose - it lines up with the page content and the tab rows
 * beneath it, which a centred heading cannot do.
 *
 * The card wears a fine grid pattern that fades out, a lamp light dropping a
 * soft cone from the top edge, and a glass surface so it sits on the motion
 * scene behind the page.
 */
export function PageHeader({
  title,
  subtitle,
  eyebrow = "LSEMS Operations",
  mark = (
    <Image
      src="/General.png"
      alt=""
      width={40}
      height={40}
      className="h-9 w-9 object-contain"
      priority
    />
  ),
  actions,
  className,
}: PageHeaderProps) {
  return (
    <header
      className={cn(
        "group/header relative isolate mb-6 overflow-hidden rounded-[1.75rem] border border-border/70 bg-gradient-to-br from-surface/90 via-surface/70 to-surface-raised/50 shadow-[inset_0_1px_0_0_color-mix(in_oklch,var(--foreground)_7%,transparent),0_28px_70px_-40px_color-mix(in_oklch,var(--primary)_55%,transparent)] backdrop-blur-2xl",
        className,
      )}
    >
      <GridPattern
        cell={44}
        fade={95}
        lit={4}
        lineColor="color-mix(in oklch, var(--foreground) 7%, transparent)"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent"
      />
      <LampLight
        color="var(--primary)"
        width={360}
        spread={24}
        intensity={0.55}
        duration={1.1}
        className="relative z-10"
      >
        <div className="flex flex-col gap-4 p-4 sm:flex-row sm:items-end sm:justify-between sm:p-5">
          <div className="flex min-w-0 items-start gap-3.5 sm:items-center">
            <div className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-primary/25 bg-primary/10 shadow-[0_0_28px_-8px_color-mix(in_oklch,var(--primary)_70%,transparent),inset_0_1px_0_0_color-mix(in_oklch,white_20%,transparent)] sm:h-14 sm:w-14">
              {mark}
            </div>
            <div className="min-w-0">
              <p className="eyebrow mb-1.5 flex items-center gap-2 text-primary/85">
                {eyebrow}
              </p>
              <h1 className="bg-gradient-to-br from-foreground via-foreground to-foreground/70 bg-clip-text text-2xl font-semibold tracking-tight text-transparent sm:text-3xl">
                {title}
              </h1>
              {subtitle && (
                <p className="mt-1.5 max-w-2xl text-sm leading-6 text-muted-foreground">
                  {subtitle}
                </p>
              )}
            </div>
          </div>
          {actions && (
            <div className="flex shrink-0 flex-wrap items-center gap-2 sm:pl-4">
              {actions}
            </div>
          )}
        </div>
      </LampLight>
    </header>
  );
}
