import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, MessageCircleWarning } from "lucide-react";
import { DiscordIcon } from "@/components/ui/discord-icon";
import { AuroraBackground } from "@/components/ui/effects/aurora-background";
import { BorderBeam } from "@/components/ui/effects/border-beam";
import { GridPattern } from "@/components/ui/effects/grid-pattern";
import { LampLight } from "@/components/ui/effects/lamp-light";
import { readAccessMatrix } from "@/lib/access-matrix-store";
import { landingRouteFor } from "@/lib/role-config";
import { getSession } from "@/lib/session";

export const metadata: Metadata = {
  title: "Los Santos Emergency Services",
  description:
    "The ECRP Los Santos Emergency Services workspace. This app is strictly for LSEMS personnel.",
};

/** Where people who are not on the team yet go to apply. */
const RECRUITMENT_DESK_URL = "https://lsems-formats.vercel.app/recruitment-desk";

/** OAuth failures that come back to the landing page as ?error=<code>. */
const OAUTH_ERRORS: Record<string, string> = {
  config: "OAuth is not configured correctly on the server. Contact an admin.",
  missing_params: "Discord's response was missing parameters. Try again.",
  bad_state: "Could not verify the OAuth response (state mismatch). Try again.",
  callback_failed:
    "Discord callback failed. Try again, and contact an admin if it persists.",
  access_denied: "You declined the authorization. Try again to continue.",
};

export default async function LandingPage({
  searchParams,
}: {
  searchParams: Promise<{
    returnTo?: string;
    error?: string;
    reason?: string;
    loggedOut?: string;
  }>;
}) {
  const [session, sp] = await Promise.all([getSession(), searchParams]);
  const requested = sp.returnTo;
  const returnTo =
    requested && requested.startsWith("/") && !requested.startsWith("//")
      ? requested
      : "/";
  const discordLoginUrl = `/api/auth/discord/login?returnTo=${encodeURIComponent(returnTo)}`;
  const errorMessage = sp.error
    ? (OAUTH_ERRORS[sp.error] ?? `OAuth error: ${sp.error}`)
    : null;
  let workspaceHref: string | null = null;
  if (session) {
    const overrides = await readAccessMatrix();
    workspaceHref = landingRouteFor(
      session.roles,
      session.discordId,
      overrides,
    );
  }

  return (
    <main className="relative isolate flex min-h-[100dvh] items-center justify-center overflow-hidden bg-background p-6">
      <AuroraBackground
        className="absolute inset-0 -z-10"
        intensity={0.4}
        speed={0.8}
      />
      <GridPattern
        className="-z-10"
        cell={52}
        fade={85}
        lit={8}
        lineColor="color-mix(in oklch, var(--foreground) 8%, transparent)"
      />

      <LampLight
        color="var(--primary)"
        width={420}
        spread={26}
        intensity={0.7}
        duration={1.3}
        className="w-full max-w-2xl rounded-[2rem]"
      >
        <BorderBeam
          duration={9}
          className="rounded-[2rem] bg-surface p-px shadow-[inset_0_1px_0_0_color-mix(in_oklch,var(--foreground)_7%,transparent),0_40px_90px_-40px_color-mix(in_oklch,var(--primary)_65%,transparent)]"
        >
          <div className="space-y-7 rounded-[calc(2rem-1px)] bg-surface px-7 py-10 text-center sm:px-12 sm:py-12">
            <div className="flex flex-col items-center gap-4">
              <span className="relative flex h-20 w-20 items-center justify-center rounded-2xl border border-primary/25 bg-[color-mix(in_oklch,var(--primary)_10%,var(--surface))] shadow-[0_0_40px_-10px_color-mix(in_oklch,var(--primary)_75%,transparent),inset_0_1px_0_0_color-mix(in_oklch,white_20%,transparent)]">
                <Image
                  src="/General.png"
                  alt="LSEMS emblem"
                  width={64}
                  height={64}
                  priority
                  className="h-16 w-16 object-contain"
                />
              </span>
              <p className="eyebrow text-primary/85">
                ECRP · Los Santos Emergency Services
              </p>
              <h1 className="text-balance bg-gradient-to-br from-foreground via-foreground to-foreground/55 bg-clip-text text-4xl font-semibold tracking-tight text-transparent sm:text-5xl">
                Emergency medical services, one workspace.
              </h1>
              <p className="mx-auto max-w-md text-pretty text-sm leading-relaxed text-muted-foreground sm:text-base">
                This app is strictly for LSEMS personnel. If you are not on the
                team yet and wish to apply, head to the Recruitment Desk.
              </p>
            </div>

            {(sp.loggedOut === "1" || sp.reason === "expired" || errorMessage) && (
              <div className="space-y-1.5 text-sm">
                {sp.loggedOut === "1" && (
                  <p className="text-muted-foreground">
                    You&apos;ve been signed out.
                  </p>
                )}
                {sp.reason === "expired" && (
                  <p className="flex items-center justify-center gap-2 text-amber-600 dark:text-amber-500">
                    <MessageCircleWarning className="h-4 w-4 shrink-0" />
                    Your session expired. Please sign in again.
                  </p>
                )}
                {errorMessage && (
                  <p className="flex items-center justify-center gap-2 text-red-600 dark:text-red-500">
                    <MessageCircleWarning className="h-4 w-4 shrink-0" />
                    {errorMessage}
                  </p>
                )}
              </div>
            )}

            <div className="flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">
              <a
                href={RECRUITMENT_DESK_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground shadow-[inset_0_1px_0_0_color-mix(in_oklch,white_22%,transparent),0_14px_34px_-14px_color-mix(in_oklch,var(--primary)_85%,transparent)] transition-[filter,transform] hover:brightness-110 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                Apply at the Recruitment Desk
                <ArrowUpRight
                  aria-hidden="true"
                  className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                />
              </a>
              {workspaceHref ? (
                <Link
                  href={workspaceHref}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-border bg-surface-raised px-5 py-3 text-sm font-medium text-foreground shadow-[inset_0_1px_0_0_color-mix(in_oklch,var(--foreground)_6%,transparent)] transition-[border-color,background-color,transform] hover:border-primary/40 hover:bg-surface-hover active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  Open workspace
                </Link>
              ) : (
                <a
                  href={discordLoginUrl}
                  className="group inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-b from-[#6772f5] to-[#5865F2] px-6 py-3 text-sm font-semibold text-white shadow-[inset_0_1px_0_0_rgba(255,255,255,0.22),0_14px_34px_-14px_rgba(88,101,242,0.9)] transition-[filter,transform] hover:brightness-110 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  <DiscordIcon className="h-5 w-5" />
                  Continue with Discord
                </a>
              )}
            </div>

            <p className="border-t border-border/60 pt-5 text-xs leading-relaxed text-muted-foreground">
              Already on the team? Sign in with your Discord account. New
              applicants go to the Recruitment Desk.
            </p>
          </div>
        </BorderBeam>
      </LampLight>
    </main>
  );
}
