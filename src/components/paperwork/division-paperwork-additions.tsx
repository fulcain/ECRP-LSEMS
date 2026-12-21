"use client";

import { useEffect, useState } from "react";
import { AlertCircle } from "lucide-react";

import { PaperworkWorkspace } from "@/components/paperwork/paperwork-workspace";
import { LoadingState } from "@/components/ui/loading-state";
import { EmptyState } from "@/components/ui/surface";
import type { PaperworkConfig } from "@/lib/paperwork/schema";

/** The database-backed paperwork workspace embedded in a division page. */
export function DivisionPaperworkAdditions({
  divisionKey,
}: {
  divisionKey: string;
}) {
  const [config, setConfig] = useState<PaperworkConfig | null>(null);
  const [loadState, setLoadState] = useState<"loading" | "ready" | "error">("loading");

  useEffect(() => {
    let active = true;
    void fetch(`/api/paperwork/${divisionKey}`)
      .then(async (response) => {
        const result = (await response.json()) as {
          config?: PaperworkConfig | null;
          error?: string;
        };
        if (!response.ok || !result.config) {
          throw new Error(result.error ?? "No database paperwork config was found.");
        }
        return result.config;
      })
      .then((databaseConfig) => {
        if (!active) return;
        setConfig(databaseConfig);
        setLoadState("ready");
      })
      .catch(() => {
        if (active) setLoadState("error");
      });
    return () => {
      active = false;
    };
  }, [divisionKey]);

  return (
    <section className="mt-10 space-y-4 border-t border-border pt-8">
      <div>
        <h2 className="text-lg font-semibold text-foreground">Paperwork</h2>
        <p className="text-sm text-muted-foreground">
          Formats are loaded from the shared paperwork database.
        </p>
      </div>
      {loadState === "loading" && <LoadingState label="Loading division paperwork" />}
      {loadState === "error" && (
        <EmptyState
          icon={AlertCircle}
          tone="error"
          title="Paperwork could not be loaded"
          description="The division paperwork could not be read from the shared database. Try again in a moment, or contact an administrator if this keeps happening."
        />
      )}
      {loadState === "ready" && config && (
        <PaperworkWorkspace config={config} showHeader={false} />
      )}
    </section>
  );
}
