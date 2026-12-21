import { ENTRY_ROUTE } from "@/configs/routes";
import Link from "next/link";
import { Home } from "lucide-react";
import type { Metadata } from "next";
import { AuroraBackground } from "@/components/ui/effects/aurora-background";
import { GridPattern } from "@/components/ui/effects/grid-pattern";
import { LampLight } from "@/components/ui/effects/lamp-light";

export const metadata: Metadata = {
  title: "Page Not Found",
  description: "The page you're looking for doesn't exist.",
};

/**
 * /not-found (Next.js built-in)
 *
 * Rendered whenever a route is not matched or notFound() is called.
 */
export default function NotFoundPage() {
  return (
    <div className="relative isolate flex min-h-screen items-center justify-center overflow-hidden p-6 pt-16 lg:pt-6">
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
        className="w-full max-w-md rounded-[1.75rem]"
      >
        <div className="w-full space-y-6 rounded-[1.75rem] border border-border/70 bg-gradient-to-b from-surface/95 to-surface/80 p-8 text-center shadow-[inset_0_1px_0_0_color-mix(in_oklch,var(--foreground)_7%,transparent),0_36px_80px_-40px_color-mix(in_oklch,var(--primary)_55%,transparent)] backdrop-blur-2xl">
          <div className="flex flex-col items-center gap-3">
            <span className="flex h-16 w-16 items-center justify-center rounded-2xl border border-primary/25 bg-primary/10 text-2xl font-bold tracking-tight text-primary shadow-[0_0_36px_-10px_color-mix(in_oklch,var(--primary)_80%,transparent)]">
              404
            </span>
            <h1 className="bg-gradient-to-br from-foreground to-foreground/60 bg-clip-text text-2xl font-semibold tracking-tight text-transparent">
              Page not found
            </h1>
            <p className="text-center text-sm leading-relaxed text-muted-foreground">
              The page you&apos;re looking for doesn&apos;t exist or has been
              moved.
            </p>
          </div>

          <div className="border-t border-border/50 pt-4">
            <Link
              href={ENTRY_ROUTE}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-b from-primary to-primary/85 px-4 py-2.5 font-semibold text-primary-foreground shadow-[inset_0_1px_0_0_color-mix(in_oklch,white_22%,transparent),0_10px_28px_-14px_color-mix(in_oklch,var(--primary)_85%,transparent)] transition-[filter,transform] hover:brightness-110 active:scale-[0.98]"
            >
              <Home className="h-4 w-4" />
              Go home
            </Link>
          </div>
        </div>
      </LampLight>
    </div>
  );
}
