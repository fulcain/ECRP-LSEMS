"use client";

import { useMedic } from "@/app/context/MedicContext";
import { Button } from "@/components/ui/button";
import { ROUTES } from "@/configs/routes";
import { AlertCircle, ArrowRight } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

export function StaffSettingsIndicator() {
  const pathname = usePathname();
  const { medicCredentials } = useMedic();

  const isIncomplete =
    !medicCredentials.name ||
    !medicCredentials.signature ||
    !medicCredentials.rank;

  if (!isIncomplete) return null;

  const isStaffPage = pathname === ROUTES.workspace.staff;

  return (
    <div className="border-b border-amber-300/25 dark:border-amber-500/25 bg-gradient-to-r from-amber-500/10 via-orange-500/10 to-rose-500/10 pt-14 lg:pt-0">
      <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="flex items-start gap-3">
          <div className="rounded-full border border-amber-300/30 dark:border-amber-400/30 bg-amber-100 dark:bg-[color-mix(in_oklch,var(--color-amber-500)_15%,var(--surface))] p-2 text-amber-700 dark:text-amber-300">
            <AlertCircle className="h-4 w-4" />
          </div>
          <div>
            <p className="text-sm font-semibold text-foreground">
              Staff settings still need to be completed
            </p>
            <p className="text-sm text-muted-foreground">
              Add your saved name, signature, and rank so every tool can use
              them automatically.
            </p>
          </div>
        </div>

        {isStaffPage ? (
          <div className="rounded-full border border-emerald-300/20 dark:border-emerald-400/20 bg-emerald-50 dark:bg-[color-mix(in_oklch,var(--color-emerald-500)_10%,var(--surface))] px-3 py-1 text-sm text-emerald-700 dark:text-emerald-300">
            Complete them here
          </div>
        ) : (
          <Button
            asChild
            variant="outline"
            className="border-amber-300/30 bg-surface text-foreground hover:bg-surface-hover"
          >
            <Link href={ROUTES.workspace.staff}>
              Open Staff Page
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        )}
      </div>
    </div>
  );
}
