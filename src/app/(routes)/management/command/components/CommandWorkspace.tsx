"use client";

import { useState } from "react";
import { FileText, History } from "lucide-react";

import { DivisionHeader } from "@/components/division/division-header";
import { PaperworkWorkspace } from "@/components/paperwork/paperwork-workspace";
import type { Tab } from "@/components/ui/tab-bar";
import type { PaperworkConfig } from "@/lib/paperwork/schema";
import type { LoginEntry } from "@/lib/login-store";
import { LoginLogTable } from "./LoginLogTable";

const LOGINS_TAB = "__logins";

/**
 * The Command page: the division's paperwork pages as tabs from its config,
 * plus the Logins tab. The Logins tab is added here rather than in the
 * paperwork config, so the Paperwork Maker keeps owning the config untouched.
 */
export function CommandWorkspace({
  config,
  logins,
  loginsConfigured,
  loginsError,
}: {
  config: PaperworkConfig;
  logins: LoginEntry[];
  loginsConfigured: boolean;
  loginsError: string | null;
}) {
  const pages = config.division.pages;
  const firstPageKey = pages[0]?.key ?? "";
  const [requested, setRequested] = useState(firstPageKey || LOGINS_TAB);

  const active =
    requested === LOGINS_TAB || pages.some((page) => page.key === requested)
      ? requested
      : firstPageKey || LOGINS_TAB;
  const activePage = pages.find((page) => page.key === active);
  const showingLogins = active === LOGINS_TAB;

  const tabs: Tab<string>[] = [
    ...pages.map((page) => ({
      value: page.key,
      label: page.label,
      icon: FileText,
    })),
    { value: LOGINS_TAB, label: "Logins", icon: History },
  ];

  return (
    <>
      <DivisionHeader
        label={config.division.label}
        emblem={config.division.emblem}
        title={
          showingLogins
            ? "Logins"
            : activePage?.label ?? pages[0]?.label ?? "Paperwork"
        }
        purpose={
          showingLogins
            ? "Members who entered the website, with their rank and the time of the login."
            : activePage?.purpose ?? pages[0]?.purpose
        }
        tabs={tabs}
        active={active}
        onChange={setRequested}
      />

      {showingLogins ? (
        <LoginLogTable
          entries={logins}
          configured={loginsConfigured}
          error={loginsError}
        />
      ) : (
        <PaperworkWorkspace
          key={active}
          config={config}
          initialPageKey={active}
          showHeader={false}
        />
      )}
    </>
  );
}
