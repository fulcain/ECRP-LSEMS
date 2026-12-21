"use client";

import { useLocalStorage } from "@/app/hooks/useLocalStorage";
import { useMedic } from "@/app/context/MedicContext";
import { NowTimeButton } from "@/components/now-time-button";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import {
  INPUT_LIMITS,
  validateName,
  validateText,
  validationMessage,
} from "@/lib/validation";
import { format } from "date-fns";
import {
  Calendar as CalendarIcon,
  Copy,
  ListChecks,
  Clock,
  FileText,
  AlertTriangle,
  ExternalLink,
} from "lucide-react";
import React, { useState, useEffect, useMemo, useRef } from "react";
import { toast } from "react-toastify";
import { meetingTemplates, MeetingType } from "@/app/templates/meetings";
import {
  forumPostToast,
  handOffAndOpenForumPost,
  handOffForumPost,
} from "@/app/helpers/forumHandoff";
import Link from "next/link";

export function MeetingAgendaProcessor() {
  const [isClient, setIsClient] = useState(false);
  useEffect(() => setIsClient(true), []);

  const { medicCredentials } = useMedic();

  const pad = (num: number, size: number = 2) =>
    String(num).padStart(size, "0");

  const [meetingType, setMeetingType] = useLocalStorage<MeetingType>(
    "meeting-type",
    "supervisor"
  );

  // The picked date and time are kept: an agenda is usually written the day
  // before it is posted, and a refresh should not cost the member the meeting it
  // already booked. Stored as an ISO string because JSON has no Date, and read
  // back as a Date, so the picker and the local-date reads behave exactly as
  // they do with a freshly picked date.
  const [dateIso, setDateIso] = useLocalStorage<string>(
    "supervisor-meeting-date",
    "",
  );
  const [time, setTime] = useLocalStorage<string>("supervisor-meeting-time", "");
  const date = useMemo(() => {
    if (!dateIso) return undefined;
    const parsed = new Date(dateIso);
    return Number.isNaN(parsed.getTime()) ? undefined : parsed;
  }, [dateIso]);
  const setDate = (next: Date | undefined) =>
    setDateIso(next ? next.toISOString() : "");
  // The generated draft is kept too: the inputs above restore with it, so the
  // page comes back to the agenda the member had finished, not an empty form.
  const [output, setOutput] = useLocalStorage<string>("supervisor-meeting-body", "");
  const [subjectLine, setSubjectLine] = useLocalStorage<string>(
    "supervisor-meeting-subject",
    "",
  );
  const [copied, setCopied] = useState(false);
  const [copiedSubject, setCopiedSubject] = useState(false);

  // A second copy must not have its "Copied!" cut short by the first one's
  // timer, so each flash replaces the timer still running and the pair is
  // cleared on the way out.
  const copiedTimerRef = useRef<number | undefined>(undefined);
  const copiedSubjectTimerRef = useRef<number | undefined>(undefined);

  const flashCopied = () => {
    setCopied(true);
    if (copiedTimerRef.current !== undefined) {
      window.clearTimeout(copiedTimerRef.current);
    }
    copiedTimerRef.current = window.setTimeout(() => setCopied(false), 2000);
  };

  const flashCopiedSubject = () => {
    setCopiedSubject(true);
    if (copiedSubjectTimerRef.current !== undefined) {
      window.clearTimeout(copiedSubjectTimerRef.current);
    }
    copiedSubjectTimerRef.current = window.setTimeout(
      () => setCopiedSubject(false),
      2000,
    );
  };

  useEffect(
    () => () => {
      if (copiedTimerRef.current !== undefined) {
        window.clearTimeout(copiedTimerRef.current);
      }
      if (copiedSubjectTimerRef.current !== undefined) {
        window.clearTimeout(copiedSubjectTimerRef.current);
      }
    },
    [],
  );

  const isCredentialsEmpty =
    !medicCredentials.name || !medicCredentials.signature || !medicCredentials.rank;

  const getOrdinal = (n: number) => {
    if (n > 5 && n < 21) return `${n}th`;
    switch (n % 10) {
      case 1:
        return `${n}st`;
      case 2:
        return `${n}nd`;
      case 3:
        return `${n}rd`;
      default:
        return `${n}th`;
    }
  };

  // The calendar hands back the picked day at local midnight, so read it back
  // with local getters - UTC getters print the previous day east of UTC.
  const formatDateForDisplay = (d: Date) => {
    const weekday = d.toLocaleString("en-GB", { weekday: "long" });
    const dayNum = d.getDate();
    const dayOrdinal = getOrdinal(dayNum);
    const month = d.toLocaleString("en-GB", { month: "long" });
    const year = d.getFullYear();
    return `${weekday}, ${dayOrdinal} ${month} ${year}`;
  };

  const formatDateForSubject = (d: Date) => {
    const day = pad(d.getDate());
    // en-GB abbreviates September as "Sept"; slice keeps every month at 3.
    const month = d
      .toLocaleString("en-US", { month: "short" })
      .slice(0, 3)
      .toUpperCase();
    const year = d.getFullYear();
    return `${day}/${month}/${year}`;
  };

  const activeTemplate = meetingTemplates.find((t) => t.value === meetingType);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!date || !time) {
      toast.error("Please select both a date and time.");
      return;
    }

    const credentialError = [
      validationMessage(validateName(medicCredentials.name, "Your name")),
      validationMessage(validateName(medicCredentials.rank, "Your rank")),
      validationMessage(
        validateText(medicCredentials.signature, "Your signature", {
          max: INPUT_LIMITS.notes,
          multiline: true,
          allowMarkup: true,
        }),
      ),
    ].find(Boolean);
    if (credentialError) {
      toast.error(`${credentialError} Update it on the Staff Page.`);
      return;
    }

    const [hhRaw, miRaw] = time.split(":");
    const hours = pad(Number(hhRaw || 0));
    const minutes = pad(Number(miRaw || 0));
    const dayNum = pad(date.getDate());
    const monthNum = pad(date.getMonth() + 1);
    const year = date.getFullYear();
    const urlDate = `${year}-${monthNum}-${dayNum}`;

    const meetingDate = formatDateForDisplay(date);
    const hour24 = Number(hhRaw || 0);
    const meridiem = hour24 < 12 ? "AM" : "PM";
    const hour12 = hour24 % 12 === 0 ? 12 : hour24 % 12;
    const meetingTime = `${hour12}:${minutes} ${meridiem}`;

    const subject =
      activeTemplate?.renderSubject(formatDateForSubject(date)) || "";
    const body =
      activeTemplate?.renderBody({
        meetingDate,
        meetingTime,
        urlDate,
        hours,
        minutes,
        medicName: medicCredentials.name,
        medicRank: medicCredentials.rank,
        medicSignature: medicCredentials.signature,
      }) || "";

    setSubjectLine(subject);
    setOutput(body);
    setCopied(false);
    setCopiedSubject(false);
    toast.success("Meeting agenda generated successfully!");
  };

  //
  // Every button in this section hands over the same whole post: the generated
  // subject line *and* the agenda, aimed at this meeting's own section. The
  // clipboard gets only what the button names - the subject line, or the body -
  // but the extension always gets both, so the posting page fills both fields
  // whichever one the member pressed. `opens` is the one thing that separates
  // the buttons: the page this one's button opens pastes the post in once, while
  // a plain Copy leaves it waiting for the shortcut.
  const handOffAgenda = (opens = false) => {
    if (!output) return false;
    const post = {
      subject: subjectLine,
      url: activeTemplate?.forumUrl,
      feature: "the meeting agenda generator",
    };
    return opens
      ? handOffAndOpenForumPost(post, output)
      : handOffForumPost(post, output);
  };

  const handleCopy = () => {
    if (!output) return;
    const handedOff = handOffAgenda();
    navigator.clipboard.writeText(output).then(() => {
      flashCopied();
      toast.success(forumPostToast(handedOff, "BBCode copied to clipboard!"));
    });
  };

  const handleCopySubject = () => {
    if (!subjectLine) return;
    const handedOff = handOffAgenda();
    navigator.clipboard.writeText(subjectLine).then(() => {
      flashCopiedSubject();
      toast.success(forumPostToast(handedOff, "Subject line copied!"));
    });
  };

  const handleClear = () => {
    setMeetingType("supervisor");
    setDate(undefined);
    setTime("");
    setOutput("");
    setSubjectLine("");
    setCopied(false);
    setCopiedSubject(false);
    toast.info("Form cleared.");
  };

  if (!isClient) return null;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-3">
        <Button asChild variant="outline">
          <a
            href="https://gov.eclipse-rp.net/viewtopic.php?t=227769"
            target="_blank"
            rel="noopener noreferrer"
          >
            Meeting Schedules (GOV) <ExternalLink aria-hidden="true" />
          </a>
        </Button>
        <Button asChild variant="outline">
          <a
            href="https://ecrplsems.com/calendar"
            target="_blank"
            rel="noopener noreferrer"
          >
            LSEMS Calendar <ExternalLink aria-hidden="true" />
          </a>
        </Button>
      </div>

      {/* Credentials Warning */}
      {isCredentialsEmpty && (
        <div className="flex items-center gap-3 rounded-2xl border border-amber-300/20 dark:border-amber-500/20 bg-amber-50 dark:bg-[color-mix(in_oklch,var(--color-amber-500)_10%,var(--surface))] p-4">
          <AlertTriangle className="h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400" />
          <div>
            <p className="text-sm font-medium text-amber-700 dark:text-amber-300">
              Staff credentials not set
            </p>
            <p className="text-xs text-amber-600/70 dark:text-amber-400/70">
              Set your name, signature, and rank in the{" "}
              <Link
                href="/workspace/staff"
                className="underline transition-colors hover:text-amber-300"
              >
                Staff Page
              </Link>{" "}
              so the signature section auto-fills.
            </p>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="flex flex-col gap-5">
        {/* Meeting Type */}
        <div className="panel-inner p-5 transition-colors hover:border-primary/30">
          <div className="space-y-5">
            <div className="flex flex-col gap-1.5">
              <Label
                htmlFor="meetingType"
                className="text-sm font-medium text-muted-foreground"
              >
                Meeting Type
              </Label>
              <Select
                value={meetingType}
                onValueChange={(value) =>
                  setMeetingType(value as MeetingType)
                }
              >
                <SelectTrigger
                  id="meetingType"
                  className="w-full border-border bg-surface-hover text-foreground transition-all duration-200 hover:border-border"
                >
                  <SelectValue placeholder="Select meeting type" />
                </SelectTrigger>
                <SelectContent className="border-border bg-surface-raised text-foreground">
                  {meetingTemplates.map((tmpl) => (
                    <SelectItem
                      key={tmpl.value}
                      value={tmpl.value}
                      className="transition-all duration-200 hover:bg-surface-hover"
                    >
                      {tmpl.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Date & Time (UTC) */}
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="meeting-date" className="text-sm font-medium text-muted-foreground">
                Meeting Date & Time (UTC)
              </Label>
              <div className="flex flex-wrap items-center gap-2">
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      id="meeting-date"
                      variant="outline"
                      className={cn(
                        "w-[260px] justify-start text-left font-normal border-border bg-surface-hover text-foreground transition-all duration-200 hover:border-border",
                        !date && "text-muted-foreground"
                      )}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {date ? format(date, "PPP") : "Pick a date"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent
                    className="w-auto border-border bg-surface-raised p-0"
                    align="start"
                  >
                    <Calendar
                      mode="single"
                      selected={date}
                      onSelect={(d) => setDate(d)}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>

                <Input
                  id="meeting-time"
                  aria-label="Meeting time (UTC)"
                  type="time"
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  className="w-[140px] border-border bg-surface-hover text-foreground transition-all duration-200 hover:border-border focus-visible:ring-2"
                />
                <NowTimeButton onFill={setTime} />
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3">
          <Button
            variant="outline"
            type="submit"
            className="border-border text-muted-foreground transition-all duration-200 hover:scale-[1.02] hover:border-indigo-500/40 hover:bg-[color-mix(in_oklch,var(--color-indigo-50)_20%,var(--surface))] dark:hover:bg-[color-mix(in_oklch,var(--color-indigo-950)_20%,var(--surface))] hover:text-indigo-800 dark:hover:text-indigo-200 active:scale-[0.98]"
          >
            Generate
          </Button>
          <Button
            variant="destructive"
            type="button"
            onClick={handleClear}
            className="transition-all duration-200 hover:scale-[1.02] active:scale-[0.98]"
          >
            Clear
          </Button>
        </div>
      </form>

      {/* Step-by-Step Instructions */}
      {activeTemplate && (
        <div className="panel-inner p-5 transition-colors hover:border-primary/30">
          <div className="mb-4 flex items-center gap-2">
            <ListChecks className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
            <h3 className="text-sm font-semibold text-foreground">
              Step-by-Step: How to Post a {activeTemplate.label}
            </h3>
          </div>
          <ol className="space-y-2">
            {activeTemplate.steps.map((step, i) => (
              <li
                key={i}
                className="flex items-start gap-3 text-sm text-muted-foreground"
              >
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-indigo-100 dark:bg-[color-mix(in_oklch,var(--color-indigo-500)_20%,var(--surface))] text-xs font-bold text-indigo-700 dark:text-indigo-300 ring-1 ring-indigo-400/30">
                  {i + 1}
                </span>
                <span className="pt-0.5">{step}</span>
              </li>
            ))}
          </ol>
        </div>
      )}

      {/* Output */}
      {output && (
        <div className="space-y-3">
          {/* Subject Line */}
          <div className="panel-inner p-5 transition-colors hover:border-primary/30">
            <div className="mb-3 flex items-center gap-2">
              <FileText className="h-4 w-4 text-muted-foreground" />
              <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Subject Line
              </h4>
            </div>
            <pre className="overflow-x-auto whitespace-pre-wrap rounded-xl border border-border bg-surface-raised p-4 font-mono text-sm leading-relaxed text-warning">
              {subjectLine}
            </pre>
            <Button
              onClick={handleCopySubject}
              variant="secondary"
              className={`mt-3 transition-all duration-200 hover:scale-[1.02] active:scale-[0.98] ${
                copiedSubject
                  ? "bg-emerald-600 text-foreground hover:bg-emerald-500"
                  : "bg-surface-hover text-foreground hover:bg-surface-hover"
              }`}
            >
              {copiedSubject ? "Copied!" : "Copy Subject Line"}
            </Button>
          </div>

          {/* BBCode Body */}
          <div className="panel-inner p-5 transition-colors hover:border-primary/30">
            <div className="mb-3 flex items-center gap-2">
              <Clock className="h-4 w-4 text-muted-foreground" />
              <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                BBCode Body
              </h4>
            </div>
            <pre className="max-h-[500px] overflow-auto whitespace-pre-wrap rounded-xl border border-border bg-surface-raised p-4 font-mono text-sm leading-relaxed text-foreground">
              {output}
            </pre>
          </div>

          <div className="flex gap-3">
            <Button
              onClick={handleCopy}
              variant="secondary"
              className={`transition-all duration-200 hover:scale-[1.02] active:scale-[0.98] ${
                copied
                  ? "bg-emerald-600 text-foreground hover:bg-emerald-500"
                  : "bg-surface-hover text-foreground hover:bg-surface-hover"
              }`}
            >
              <Copy className="mr-2 h-4 w-4" />
              {copied ? "Copied!" : "Copy BBCode to Clipboard"}
            </Button>
            {activeTemplate?.forumUrl && output && (
              <a
                href={activeTemplate.forumUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => {
                  const handedOff = handOffAgenda(true);
                  navigator.clipboard.writeText(output).then(() => {
                    flashCopied();
                    toast.success(
                      forumPostToast(
                        handedOff,
                        "BBCode copied! Opening forum...",
                        true,
                      ),
                    );
                  });
                }}
              >
                <Button
                  variant="secondary"
                  className="transition-all duration-200 hover:scale-[1.02] active:scale-[0.98] bg-indigo-600 text-foreground hover:bg-indigo-500"
                >
                  <Copy className="mr-2 h-4 w-4" />
                  Copy BBCode & Open Forum
                </Button>
              </a>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
