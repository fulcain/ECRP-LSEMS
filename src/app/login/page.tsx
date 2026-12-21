import type { Metadata } from "next";
import Image from "next/image";
import { Suspense } from "react";
import { LoginButton } from "@/app/login/LoginButton";
import { AuroraBackground } from "@/components/ui/effects/aurora-background";
import { GridPattern } from "@/components/ui/effects/grid-pattern";
import { LampLight } from "@/components/ui/effects/lamp-light";
import { BorderBeam } from "@/components/ui/effects/border-beam";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in with Discord to access LSEMS.",
};

export default function LoginPage() {
  return (
    <div className="relative isolate flex min-h-screen items-center justify-center overflow-hidden p-6">
      <AuroraBackground
        className="absolute inset-0 -z-10"
        intensity={0.4}
        speed={0.8}
      />
      <GridPattern
        className="-z-10"
        cell={52}
        fade={85}
        lit={7}
        lineColor="color-mix(in oklch, var(--foreground) 8%, transparent)"
      />

      <LampLight
        color="var(--primary)"
        width={420}
        spread={26}
        intensity={0.7}
        duration={1.3}
        className="w-full max-w-sm rounded-[1.75rem]"
      >
        <div className="relative">
          <BorderBeam
            duration={8}
            className="rounded-[1.75rem] bg-gradient-to-b from-surface/95 via-surface/90 to-surface/80 p-px shadow-[inset_0_1px_0_0_color-mix(in_oklch,var(--foreground)_7%,transparent),0_40px_90px_-40px_color-mix(in_oklch,var(--primary)_65%,transparent)] backdrop-blur-2xl"
          >
            <div className="space-y-6 rounded-[calc(1.75rem-1px)] bg-surface/80 p-8 text-center">
              <div className="flex flex-col items-center gap-4">
                {/* The one emblem the app owns - the same file the sidebar, the
                    page headers and the favicon draw, so a signed-out member is
                    already looking at the same mark they will see inside. */}
                <div className="relative flex h-20 w-20 items-center justify-center rounded-2xl border border-primary/25 bg-primary/10 shadow-[0_0_40px_-10px_color-mix(in_oklch,var(--primary)_75%,transparent),inset_0_1px_0_0_color-mix(in_oklch,white_20%,transparent)]">
                  <Image
                    src="/General.png"
                    alt=""
                    width={64}
                    height={64}
                    className="h-16 w-16 object-contain"
                    priority
                  />
                </div>
                <div className="space-y-1.5">
                  <p className="eyebrow text-primary/85">LSEMS Operations</p>
                  <h1 className="bg-gradient-to-br from-foreground via-foreground to-foreground/60 bg-clip-text text-3xl font-semibold tracking-tight text-transparent">
                    ECRP LSEMS
                  </h1>
                  <p className="text-sm text-muted-foreground">
                    Sign in with Discord to continue.
                  </p>
                </div>
              </div>

              <Suspense
                fallback={
                  <div
                    className="h-12 w-full animate-pulse rounded-xl bg-surface-hover"
                    aria-hidden="true"
                  />
                }
              >
                <LoginButton />
              </Suspense>

              <p className="border-t border-border/50 pt-4 text-xs leading-relaxed text-muted-foreground">
                You must be a member of the{" "}
                <span className="font-semibold text-foreground">
                  [ECRP] Los Santos Emergency Medical Services
                </span>{" "}
                discord server.
              </p>
            </div>
          </BorderBeam>
        </div>
      </LampLight>
    </div>
  );
}
