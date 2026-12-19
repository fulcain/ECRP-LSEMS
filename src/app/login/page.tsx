import type { Metadata } from "next";
import Image from "next/image";
import { Suspense } from "react";
import { LoginButton } from "@/app/login/LoginButton";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in with Discord to access LSEMS.",
};

export default function LoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center p-6">
      <div className="w-full max-w-sm rounded-lg border border-border/40 bg-surface p-8 text-center space-y-6">
        <div className="flex flex-col items-center gap-4">
          {/* The one emblem the app owns - the same file the sidebar, the
              page headers and the favicon draw, so a signed-out member is
              already looking at the same mark they will see inside. */}
          <Image
            src="/General.png"
            alt=""
            width={64}
            height={64}
            className="h-16 w-16 object-contain"
            priority
          />
          <div className="space-y-1">
            <h1 className="text-xl font-semibold tracking-tight">LSEMS</h1>
            <p className="text-sm text-muted-foreground">
              Sign in with Discord to continue.
            </p>
          </div>
        </div>

        <Suspense
          fallback={
            <div
              className="h-10 w-full animate-pulse rounded-md bg-surface-hover"
              aria-hidden="true"
            />
          }
        >
          <LoginButton />
        </Suspense>

        <p className="text-xs text-muted-foreground pt-4 border-t border-border/30">
          You must be a member of the{" "}
          <span className="font-bold>">
            [ECRP] Los Santos Emergency Medical Services
          </span>{" "}
          discord server.
        </p>
      </div>
    </div>
  );
}

