import Link from "next/link";
import type { Metadata } from "next";
import { ShieldAlert } from "lucide-react";
import { AuroraBackground } from "@/components/ui/effects/aurora-background";
import { GridPattern } from "@/components/ui/effects/grid-pattern";
import { LampLight } from "@/components/ui/effects/lamp-light";

export const metadata: Metadata = {
  title: "Access Denied",
  description: "Your Discord account doesn't have access to this page.",
};

export default async function UnauthorizedPage({
  searchParams,
}: {
  searchParams: Promise<{ path?: string; reason?: string; division?: string }>;
}) {
  const sp = await searchParams;
  const path = sp.path ?? "this page";
  const reason = sp.reason;
  // Set by the middleware when the refused page belongs to a division, so the
  // message says *whose* page it is instead of leaving people guessing.
  const division = sp.division;

  const heading =
    reason === "not_in_guild"
      ? "You're not in the ECRP Discord server"
      : "Access denied";

  const body =
    reason === "not_in_guild" ? (
      <>
        Your Discord account isn&apos;t a member of the ECRP server, so it
        can&apos;t be granted access.{" "}
        <Link
          href={
            process.env.NEXT_PUBLIC_DISCORD_INVITE_URL || "https://discord.com/"
          }
          target="_blank"
          rel="noopener noreferrer"
          className="text-primary font-medium hover:underline"
        >
          Join the server
        </Link>
        , then{" "}
        <Link href="/login" className="text-primary font-medium hover:underline">
          sign in again
        </Link>
        .
      </>
    ) : (
      <>
        Your Discord account doesn&apos;t have a role that grants access to{" "}
        <code className="rounded bg-surface-hover px-1.5 py-0.5 text-xs">{path}</code>
        {division ? (
          <>
            {" "}
            - that page belongs to the{" "}
            <span className="font-medium text-foreground">{division}</span>{" "}
            division, so one of its Discord roles is required.
          </>
        ) : (
          "."
        )}{" "}
        Contact an LSEMS administrator to request the appropriate role.
      </>
    );

  return (
    <div className="relative isolate flex min-h-screen items-center justify-center overflow-hidden p-6">
      <AuroraBackground className="absolute inset-0 -z-10" intensity={0.35} />
      <GridPattern
        className="-z-10"
        cell={52}
        fade={85}
        lit={6}
        lineColor="color-mix(in oklch, var(--foreground) 8%, transparent)"
      />
      <LampLight
        color="var(--warning)"
        width={320}
        spread={24}
        intensity={0.6}
        className="w-full max-w-sm rounded-[1.75rem]"
      >
        <div className="w-full space-y-6 rounded-[1.75rem] border border-border/70 bg-gradient-to-b from-surface/95 to-surface/80 p-8 text-center shadow-[inset_0_1px_0_0_color-mix(in_oklch,var(--foreground)_7%,transparent),0_36px_80px_-40px_color-mix(in_oklch,var(--warning)_50%,transparent)] backdrop-blur-2xl">
          <div className="flex flex-col items-center gap-3">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-warning/10 ring-1 ring-warning/30 shadow-[0_0_36px_-10px_color-mix(in_oklch,var(--warning)_80%,transparent)]">
              <ShieldAlert className="h-7 w-7 text-warning" />
            </div>
            <h1 className="text-xl font-semibold tracking-tight">{heading}</h1>
          </div>

          <p className="text-sm leading-relaxed text-muted-foreground">{body}</p>

          <div className="flex flex-col gap-2 border-t border-border/50 pt-4">
            <Link
              href="/login"
              className="inline-flex w-full items-center justify-center rounded-xl bg-gradient-to-b from-primary to-primary/85 px-4 py-2.5 text-sm font-medium text-primary-foreground shadow-[inset_0_1px_0_0_color-mix(in_oklch,white_22%,transparent),0_10px_28px_-14px_color-mix(in_oklch,var(--primary)_85%,transparent)] transition-[filter,transform] hover:brightness-110 active:scale-[0.98]"
            >
              Sign in with a different account
            </Link>
            <form action="/api/auth/logout" method="post">
              <button
                type="submit"
                className="text-xs text-muted-foreground transition-colors hover:text-foreground"
              >
                Sign out
              </button>
            </form>
          </div>
        </div>
      </LampLight>
    </div>
  );
}
