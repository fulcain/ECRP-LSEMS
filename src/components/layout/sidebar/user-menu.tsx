"use client";

import { useEffect, useState } from "react";
import { memberDisplayName } from "@/lib/member-name";
import { discordDefaultAvatarUrl } from "@/lib/discord";
import { LogOut, MessageCircle, User as UserIcon } from "lucide-react";
import Link from "next/link";
import { RankBadge } from "@/components/ui/rank-badge";

interface MeResponseUser {
  discordId: string;
  username: string;
  globalName: string | null;
  nick: string | null;
  avatar: string | null;
  avatarUrl: string | null;
  roles: string[];
}

export function UserMenu({
  collapsed = false,
  rankLabel,
}: {
  collapsed?: boolean;
  rankLabel?: string | null;
}) {
  const [user, setUser] = useState<MeResponseUser | null | undefined>(
    undefined,
  );
  const [avatarFailed, setAvatarFailed] = useState(false);
  const [defaultAvatarFailed, setDefaultAvatarFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/auth/me")
      .then(async (res) => {
        if (cancelled) return;
        if (res.ok) {
          const data = await res.json();
          setUser(data.user ?? null);
        } else {
          setUser(null);
        }
      })
      .catch(() => {
        if (!cancelled) setUser(null);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (user === undefined) {
    return <div className="h-9 w-9 rounded-full bg-surface-hover animate-pulse" />;
  }

  if (!user) {
    return (
      <Link
        href="/login"
        className={`inline-flex cursor-pointer items-center justify-center gap-2 rounded-md bg-discord text-sm font-semibold text-white transition-colors hover:bg-discord-hover ${collapsed ? "h-9 w-9 p-0" : "w-full px-3 py-2"}`}
        title="Sign in with Discord"
      >
        <MessageCircle className="h-4 w-4 shrink-0" />
        {!collapsed && <span className="whitespace-nowrap">Sign in</span>}
      </Link>
    );
  }

  const displayName = memberDisplayName(user) ?? user.username;
  const useDefaultAvatar = !user.avatarUrl || avatarFailed;
  const avatarSrc = useDefaultAvatar
    ? discordDefaultAvatarUrl(user.discordId)
    : user.avatarUrl!;

  if (collapsed) {
    return (
      <div
        className="flex w-full justify-center"
        title={`${displayName}${rankLabel ? ` · ${rankLabel}` : ""}`}
      >
        {defaultAvatarFailed ? (
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-surface-hover">
            <UserIcon className="h-4 w-4 text-muted-foreground" />
          </div>
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={avatarSrc}
            alt={`${displayName}'s Discord avatar`}
            className="h-9 w-9 rounded-full ring-2 ring-border"
            onError={() => {
              if (useDefaultAvatar) setDefaultAvatarFailed(true);
              else setAvatarFailed(true);
            }}
          />
        )}
      </div>
    );
  }

  return (
    <div className="flex w-full min-w-0 flex-col gap-2.5">
      {/* The name owns its own row: sharing one with the Sign out button left it
          roughly 80px of a 236px column, so anything longer than a short
          nickname was clipped. It is also sized off the sidebar's own width,
          never a viewport breakpoint - the column is a fixed 256px and the
          mobile sheet 320px, so `sm:` hid the name at exactly those sizes. */}
      <div className="flex w-full min-w-0 items-center gap-2.5">
        {defaultAvatarFailed ? (
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-surface-hover">
            <UserIcon className="h-4 w-4 text-muted-foreground" />
          </div>
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={avatarSrc}
            alt={`${displayName}'s Discord avatar`}
            className="h-9 w-9 shrink-0 rounded-full ring-2 ring-border"
            onError={() => {
              if (useDefaultAvatar) setDefaultAvatarFailed(true);
              else setAvatarFailed(true);
            }}
          />
        )}
        <span className="flex min-w-0 flex-1 items-center gap-1.5">
          <RankBadge
            rank={rankLabel}
            className="min-w-0 shrink text-xs"
          />
          <span
            className="min-w-0 truncate text-xs font-semibold leading-none text-foreground"
            title={displayName}
          >
            {displayName}
          </span>
        </span>
      </div>
      <form action="/api/auth/logout" method="post" className="w-full">
        <button
          type="submit"
          className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-md border border-border bg-surface-raised px-3 py-2 text-sm font-medium text-foreground transition-colors hover:bg-surface-hover"
          title="Sign out"
        >
          <LogOut className="h-4 w-4 shrink-0" />
          <span className="whitespace-nowrap">Sign out</span>
        </button>
      </form>
    </div>
  );
}
