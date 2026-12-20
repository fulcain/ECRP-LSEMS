"use client";

import { ChevronDown, ExternalLink } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { DivisionQuickLinksLink } from "@/components/division-quick-links-link";
import { DivisionUserGroupsLink } from "@/components/division/division-user-groups-link";
import type { DivisionKey } from "@/configs/roles";
import type { GovGroupKey } from "@/app/constants/gov-groups";
import type { QuickLink } from "@/app/constants/divisions";

/** Above this many declared links they move into one menu instead of filling the header. */
const INLINE_LIMIT = 2;

function LinkItem({ link }: { link: QuickLink }) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <a
          href={link.url}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2 rounded-lg border border-border/70 bg-background/50 px-3 py-2 text-sm text-foreground transition-colors hover:border-primary/40 hover:bg-muted focus-visible:border-primary focus-visible:outline-none"
        >
          <span className="min-w-0 flex-1 truncate">{link.name}</span>
          <ExternalLink className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
        </a>
      </TooltipTrigger>
      <TooltipContent side="top">{link.name}</TooltipContent>
    </Tooltip>
  );
}

/**
 * The header actions for a division workspace: its forum-group link, its Quick
 * Links directory entry, and the links the division declares in `quickLinks`.
 *
 * A short list stays inline. A long one (10+ links) collapses into one menu, so
 * the header card keeps its height and the content below does not get pushed
 * down on any screen size.
 */
export function DivisionHeaderActions({
  division,
  group,
  links = [],
}: {
  /** The division key - used to resolve its Quick Links scope. */
  division: DivisionKey;
  /** Any group in this division's set, by `GovGroupKey`. Defaults to the division key. */
  group?: GovGroupKey;
  /** The division's own quick-links list (from its module's `data.quickLinks`). */
  links?: readonly QuickLink[];
}) {
  const inline = links.length <= INLINE_LIMIT;

  return (
    <TooltipProvider>
      <div className="flex flex-wrap items-center gap-2">
        {group && <DivisionUserGroupsLink group={group} />}
        <DivisionQuickLinksLink division={division} />
        {inline
          ? links.map((link) => (
              <Tooltip key={`${link.name}-${link.url}`}>
                <TooltipTrigger asChild>
                  <Button asChild size="sm" variant="outline">
                    <a
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1.5"
                    >
                      <span className="max-w-40 truncate sm:max-w-none">
                        {link.name}
                      </span>
                      <ExternalLink className="ml-1 h-3.5 w-3.5 shrink-0" />
                    </a>
                  </Button>
                </TooltipTrigger>
                <TooltipContent side="bottom">{link.name}</TooltipContent>
              </Tooltip>
            ))
          : links.length > 0 && (
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    size="sm"
                    variant="outline"
                    aria-label={`Division links (${links.length})`}
                  >
                    Links
                    <span className="text-xs text-muted-foreground">
                      {links.length}
                    </span>
                    <ChevronDown className="h-3.5 w-3.5" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent
                  align="end"
                  sideOffset={6}
                  className="w-80 max-w-[calc(100vw-2rem)] p-2"
                >
                  <div className="grid max-h-80 gap-1.5 overflow-y-auto sm:grid-cols-2">
                    {links.map((link) => (
                      <LinkItem key={`${link.name}-${link.url}`} link={link} />
                    ))}
                  </div>
                </PopoverContent>
              </Popover>
            )}
      </div>
    </TooltipProvider>
  );
}
