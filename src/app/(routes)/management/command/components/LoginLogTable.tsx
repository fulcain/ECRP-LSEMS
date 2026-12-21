"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { formatInTimeZone } from "date-fns-tz";
import { History, RefreshCw, Search } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { RankBadge } from "@/components/ui/rank-badge";
import { EmptyState, PageSection } from "@/components/ui/surface";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { LoginEntry } from "@/lib/login-store";

function loginTime(at: string): string {
  const date = new Date(at);
  if (Number.isNaN(date.getTime())) return at;
  return `${formatInTimeZone(date, "UTC", "dd MMM yyyy, HH:mm")} UTC`;
}

/**
 * The Command page's Logins tab: every recorded login, newest first, with a
 * search over the name and the rank. The rows come from the server; Refresh
 * re-reads them without leaving the tab.
 */
export function LoginLogTable({
  entries,
  configured,
  error,
}: {
  entries: LoginEntry[];
  configured: boolean;
  error: string | null;
}) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [refreshing, startRefresh] = useTransition();

  const visible = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();
    if (!query) return entries;
    return entries.filter((entry) =>
      `${entry.name} ${entry.rank}`.toLocaleLowerCase().includes(query),
    );
  }, [entries, search]);

  return (
    <PageSection
      title="Logins"
      description="When a member enters the website their name, rank and the time are added here. Newest first. A visit within 15 minutes of the last one reuses that row."
      action={
        <Button
          type="button"
          size="sm"
          variant="outline"
          loading={refreshing}
          onClick={() => startRefresh(() => router.refresh())}
        >
          <RefreshCw />
          Refresh
        </Button>
      }
    >
      {!configured ? (
        <EmptyState
          icon={History}
          title="Login history is not available"
          description="The login log needs a database. Set MONGODB_URI on this deployment to record and show logins."
        />
      ) : error ? (
        <EmptyState
          icon={History}
          title="Login history could not be loaded"
          description={error}
          tone="error"
        />
      ) : entries.length === 0 ? (
        <EmptyState
          icon={History}
          title="No logins yet"
          description="Entries appear here as members sign in and enter the website."
        />
      ) : (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="relative w-full sm:w-72">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search by name or rank"
                aria-label="Search logins"
                className="pl-8"
              />
            </div>
            <p className="text-xs text-muted-foreground">
              {visible.length === 1 ? "1 login" : `${visible.length} logins`}
              {visible.length !== entries.length ? ` of ${entries.length}` : ""}
            </p>
          </div>

          {visible.length === 0 ? (
            <EmptyState
              icon={Search}
              title="Nothing matches that search"
              description="Try another name or rank."
            />
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Rank</TableHead>
                  <TableHead>Time of login</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {visible.map((entry) => (
                  <TableRow key={entry.id}>
                    <TableCell className="font-medium text-foreground">
                      {entry.name}
                    </TableCell>
                    <TableCell>
                      <RankBadge rank={entry.rank} fallback="No rank" />
                    </TableCell>
                    <TableCell className="tabular-nums text-muted-foreground">
                      <time dateTime={entry.at}>{loginTime(entry.at)}</time>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </div>
      )}
    </PageSection>
  );
}
