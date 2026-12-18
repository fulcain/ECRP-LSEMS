"use client";

import { useEffect, useState } from "react";

import { PaperworkWorkspace } from "@/components/paperwork/paperwork-workspace";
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
      {loadState === "loading" && (
        <p className="text-sm text-muted-foreground">Loading division paperwork…</p>
      )}
      {loadState === "error" && (
        <p role="alert" className="text-sm text-destructive">
          Division paperwork could not be loaded from the database.
        </p>
      )}
      {loadState === "ready" && config && (
        <PaperworkWorkspace config={config} showHeader={false} />
      )}
    </section>
  );
}
