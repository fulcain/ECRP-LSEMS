"use client";

import { useLocalStorage } from "@/app/hooks/useLocalStorage";
import { EmployeeNameInput } from "@/components/employees/employee-name-input";
import { useMedic } from "@/app/context/MedicContext";
import { copyBBCode } from "@/app/helpers/copyBBCode";
import { copyBBCodeForOpenLink } from "@/app/helpers/copyBBCodeAndOpenSite";
import { getCurrentDateShort } from "@/app/helpers/getCurrentDateFormatted";
import { GOV_STAFF_ROSTER_EDIT_URL } from "@/app/helpers/govLinks";
import { DASHBOARD_URL } from "./contract/constants";
import {
  handOffAndOpenForumPost,
  handOffForumPost,
  pickPostTarget,
} from "@/app/helpers/forumHandoff";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "react-toastify";
import {
  INPUT_LIMITS,
  validateDateString,
  validateName,
  validateText,
  validateUrl,
  validationMessage,
} from "@/lib/validation";

import React, { useMemo } from "react";
import Link from "next/link";
import {
  Copy,
  Users,
  AlertTriangle,
  CheckSquare,
  Square,
  ExternalLink,
  MessageSquare,
  Headphones,
  FileText,
  ClipboardCheck,
  RotateCcw,
  Globe,
  ListChecks,
  Shield,
  Archive,
  KeyRound,
  FolderArchive,
  ScrollText,
  Ban,
  LogOut,
} from "lucide-react";
import {
  personnelFileDischargeTemplate,
  dischargeNoticeTemplate,
  resignationRemarksTemplate,
  revokeAccessTemplate,
  playerLogTemplate,
} from "@/app/templates/resignations";
import type { DischargeType } from "@/app/templates/resignations";
import { PromotionRankSelect } from "./PromotionRankSelect";
import { rankInfo, rankOrderHighToLow } from "@/app/templates/promotions";
import type { PromotionRank } from "@/app/templates/promotions";

type OocItem = {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  copyText?: string;
  copyLabel?: string;
  note?: string;
  action?: { label: string; url: string };
};

type IcStep = {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  copyText?: string;
  titleText?: string;
  copyLabel?: string;
  note?: string;
  warning?: boolean;
  action?: { label: string; url: string };
  secondaryAction?: { label: string; url: string };
  subItems?: {
    id: string;
    label: string;
    copyText?: string;
    copyLabel?: string;
  }[];
};

const copyPlain = async (text: string) => {
  // The step's body went to the extension; the title is the half the member
  // pastes by hand, so it is the one that lands on the clipboard - and the
  // one that has to say it did.
  try {
    await navigator.clipboard.writeText(text);
    toast.success("Title copied to clipboard.");
  } catch {
    toast.error("Couldn't copy the title - check browser permissions.");
  }
};

export function ResignationProcessor() {
  const { medicCredentials } = useMedic();

  const [personnelName, setPersonnelName] = useLocalStorage(
    "resig-personnel-name",
    "",
  );
  const [employeeRank, setEmployeeRank] = useLocalStorage<PromotionRank>(
    "resig-employee-rank",
    "emt-b",
  );
  const [dischargeType, setDischargeType] = useLocalStorage<DischargeType>(
    "resig-discharge-type",
    "Honorable",
  );
  const [dischargeDate, setDischargeDate] = useLocalStorage(
    "resig-discharge-date",
    "",
  );
  const [dischargeReason, setDischargeReason] = useLocalStorage(
    "resig-discharge-reason",
    "",
  );
  const [resignationPostUrl, setResignationPostUrl] = useLocalStorage(
    "resig-post-url",
    "",
  );
  const [personnelFileUrl, setPersonnelFileUrl] = useLocalStorage(
    "resig-personnel-file-url",
    "",
  );
  const [dischargeRpLink, setDischargeRpLink] = useLocalStorage(
    "resig-discharge-rp-link",
    "",
  );

  const [completedSteps, setCompletedSteps] = useLocalStorage<string[]>(
    "resig-completed-steps",
    [],
  );
  const [completedOoc, setCompletedOoc] = useLocalStorage<string[]>(
    "resig-completed-ooc",
    [],
  );

  const isCredentialsEmpty =
    !medicCredentials.name || !medicCredentials.signature || !medicCredentials.rank;

  const detailsError = () => {
    const message = [
      validationMessage(validateName(personnelName, "Full name")),
      validationMessage(validateDateString(dischargeDate, "Discharge date")),
      validationMessage(
        validateText(dischargeReason, "Discharge reason", {
          max: INPUT_LIMITS.text,
        }),
      ),
      validationMessage(
        validateUrl(resignationPostUrl, "Resignation post URL", {
          required: false,
        }),
      ),
      validationMessage(
        validateUrl(personnelFileUrl, "Personnel file URL", {
          required: false,
        }),
      ),
      validationMessage(
        validateUrl(dischargeRpLink, "Discharge RP link", { required: false }),
      ),
    ].find(Boolean);
    if (message) toast.error(message);
    return message;
  };

  const reachOutTag = medicCredentials.name
    ? `[Reached out to, ${medicCredentials.name}]`
    : "[Reached out to, YOURNAME]";

  // Older drafts stored a free-text rank; fall back to EMT-B when it isn't a
  // known rank key so the dropdown always has a valid selection.
  const employeeRankValue: PromotionRank =
    employeeRank in rankInfo ? employeeRank : "emt-b";

  const personnelFileBBCode = useMemo(
    () =>
      personnelFileDischargeTemplate.renderBody({
        date: dischargeDate,
        dischargeType,
        dischargedBy: medicCredentials.name,
        paperworkLink: resignationPostUrl,
      }),
    [dischargeDate, dischargeType, medicCredentials.name, resignationPostUrl],
  );

  const dischargeNoticeBBCode = useMemo(
    () =>
      dischargeNoticeTemplate.renderBody({
        employeeRank: rankInfo[employeeRankValue].label,
        employeeName: personnelName,
        date: dischargeDate,
        dischargeType,
        reason: dischargeReason,
        processedByName: medicCredentials.name,
        processedByRank: medicCredentials.rank,
      }),
    [
      employeeRankValue,
      personnelName,
      dischargeDate,
      dischargeType,
      dischargeReason,
      medicCredentials,
    ],
  );

  const resignationRemarksBBCode = useMemo(
    () =>
      resignationRemarksTemplate.renderBody({
        dischargeType,
        justification: dischargeReason,
        signature: medicCredentials.signature,
        medicName: medicCredentials.name,
        medicRank: medicCredentials.rank,
      }),
    [dischargeType, dischargeReason, medicCredentials],
  );

  const revokeAccessBBCode = useMemo(
    () =>
      revokeAccessTemplate.renderBody({
        employeeName: personnelName,
      }),
    [personnelName],
  );

  const playerLogBBCode = useMemo(
    () =>
      playerLogTemplate.renderBody({
        date: dischargeDate,
        employeeName: personnelName,
        reason: dischargeReason,
        rpLink: dischargeRpLink || undefined,
      }),
    [dischargeDate, personnelName, dischargeReason, dischargeRpLink],
  );

  const dischargeTitle = useMemo(() => {
    const type = dischargeType === "Dishonorable" ? "Dishonorable" : "Honorable";
    return `${type} Discharge | ${personnelName || "Fname Lname"}`;
  }, [dischargeType, personnelName]);

  const toggleStep = (id: string) => {
    setCompletedSteps((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  };

  const toggleOoc = (id: string) => {
    setCompletedOoc((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  };

  const resetChecklists = () => {
    setCompletedSteps([]);
    setCompletedOoc([]);
  };

  const icSteps: IcStep[] = useMemo(
    () => [
      {
        id: "review",
        label:
          "Read through the resignation and ensure it has details and reasoning",
        icon: ScrollText,
        action: {
          label: "Open Resignation Forum",
          url: "https://gov.eclipse-rp.net/viewtopic.php?t=229964",
        },
        subItems: [
          {
            id: "review-lack",
            label:
              "If details/reasoning are missing: mark the topic with the reach-out tag, email the employee (BCC High Command), recommend an LOA/ROH or EMT-P switch if eligible, then wait 24 hours after the reach-out",
            copyText: reachOutTag,
            copyLabel: "Copy reach-out tag",
          },
          {
            id: "review-ok",
            label:
              "If details/reasoning are present: confirm the resignation was posted 24+ hours ago before proceeding",
          },
        ],
      },
      {
        id: "personnel-file",
        label:
          "Update the first post under the Discharge Section of the Personnel File",
        copyText: personnelFileBBCode,
        icon: FileText,
        action: {
          label: personnelFileUrl ? "Open Employee File" : "Open Personnel Files",
          url: personnelFileUrl || "https://gov.eclipse-rp.net/viewforum.php?f=605",
        },
      },
      {
        id: "archive-personnel",
        label: "Archive the personnel file",
        icon: Archive,
      },
      {
        id: "discharge-notice",
        label: "Post the Discharge notice under Employee Adjustments",
        copyText: dischargeNoticeBBCode,
        titleText: dischargeTitle,
        icon: ClipboardCheck,
        action: {
          label: "Copy & Open Employee Adjustment",
          url: "https://gov.eclipse-rp.net/posting.php?mode=post&f=573",
        },
      },
      {
        id: "roster",
        label:
          "Update the Roster, removing them (CTRL+F for name & callsign)",
        icon: Users,
        action: {
          label: "Open Staff Roster",
          url: GOV_STAFF_ROSTER_EDIT_URL,
        },
      },
      {
        id: "dashboard",
        label:
          "Open the LSEMS Dashboard, find their name, click 'REMOVE', and follow the on-screen prompts.",
        icon: Globe,
        action: { label: "Open Dashboard", url: DASHBOARD_URL },
      },
      {
        id: "points-of-contact",
        label:
          "If they were a divisional head/assistant head, remove them from the Points of Contact list",
        icon: ClipboardCheck,
        action: {
          label: "Open Points of Contact",
          url: "https://gov.eclipse-rp.net/viewtopic.php?p=647937#p647937",
        },
      },
      {
        id: "one-to-one",
        label: "Remove them from the 1:1 list",
        icon: ListChecks,
        action: {
          label: "Open 1:1 List",
          url: "https://gov.eclipse-rp.net/viewtopic.php?p=852847#p852847",
        },
      },
      {
        id: "revoke-access",
        label:
          "Revoke access cards, keys, and all other employment-issued access (( Roleplay revoking access and save a screenshot of the roleplay with /time ))",
        icon: KeyRound,
        copyText: revokeAccessBBCode,
        copyLabel: "Copy /me",
      },
      {
        id: "usergroups",
        label: "Remove them from their LSEMS usergroups",
        icon: Shield,
      },
      {
        id: "emr-profile",
        label:
          "For EMR resignations/terminations: archive their EMR Profile or Reinstatement Profile",
        icon: FolderArchive,
        action: {
          label: "Open EMR Profiles",
          url: "https://gov.eclipse-rp.net/viewforum.php?f=617",
        },
        secondaryAction: {
          label: "Open Reinstatement Profiles",
          url: "https://gov.eclipse-rp.net/viewforum.php?f=601",
        },
      },
      {
        id: "duty-reports",
        label:
          "Archive their Duty Reports topic and FT Session Reports topic, if they had one",
        icon: FileText,
        action: {
          label: "Open Duty Reports",
          url: "https://gov.eclipse-rp.net/viewforum.php?f=755",
        },
      },
      {
        id: "divisional-file",
        label: "Archive their Divisional Personnel File",
        icon: FolderArchive,
        action: {
          label: "Open Divisional Personnel Files",
          url: "https://gov.eclipse-rp.net/viewforum.php?f=4155",
        },
      },
      {
        id: "ia-check",
        label:
          "Ensure there was no notice of an active IA case involving them",
        icon: AlertTriangle,
        warning: true,
        action: {
          label: "Open Supervisor Discussion Board",
          url: "https://gov.eclipse-rp.net/viewforum.php?f=1933",
        },
      },
      {
        id: "suspension-check",
        label: "Ensure they are not currently suspended",
        icon: Ban,
        warning: true,
        note: "Failure to meet either check above is grounds for a Dishonorable Discharge",
        action: {
          label: "Open Employee Adjustments",
          url: "https://gov.eclipse-rp.net/viewforum.php?f=573",
        },
      },
      {
        id: "resignation-remarks",
        label:
          "Respond to the resignation post with the remarks format before archiving it",
        copyText: resignationRemarksBBCode,
        icon: MessageSquare,
        // The remarks are a reply in the member's own resignation topic, so the
        // pasted link is what opens - the forum is only the fallback.
        action: {
          label: "Copy & Open Resignation Post",
          url:
            resignationPostUrl || "https://gov.eclipse-rp.net/viewforum.php?f=614",
        },
      },
    ],
    [
      reachOutTag,
      personnelFileBBCode,
      dischargeNoticeBBCode,
      resignationRemarksBBCode,
      dischargeTitle,
      resignationPostUrl,
      personnelFileUrl,
      revokeAccessBBCode,
    ],
  );

  const oocItems: OocItem[] = useMemo(
    () => [
      {
        id: "player-log",
        label:
          "Update player-logs in the LSEMS Discord and attach the revoke-access proof screenshot",
        icon: MessageSquare,
        copyText: playerLogBBCode,
        copyLabel: "Copy player-log",
      },
      {
        id: "usergroup-request",
        label:
          "Request usergroup removal in the #forum-and-f4-requests channel",
        icon: Users,
        note: "Strongly encouraged - doing it this way is easier on you and your time.",
      },
      {
        id: "discord-roles",
        label:
          "Remove Discord roles. Issue the Guest role for an Honorable discharge; kick from Discord for a Dishonorable discharge.",
        icon: Headphones,
      },
    ],
    [playerLogBBCode],
  );

  const completedOocCount = oocItems.filter((item) =>
    completedOoc.includes(item.id),
  ).length;

  return (
    <div className="space-y-4">

      {/* Credentials Warning */}
      {isCredentialsEmpty && (
        <div className="flex items-center gap-3 rounded-xl border border-amber-300/20 dark:border-amber-500/20 bg-amber-50 dark:bg-[color-mix(in_oklch,var(--color-amber-500)_10%,var(--surface))] p-4">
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
              so templates can auto-fill your information.
            </p>
          </div>
        </div>
      )}

      {/* Personnel Info */}
      <div className="panel-inner p-5">
        <div className="mb-4 flex items-center gap-2">
          <LogOut className="h-4 w-4 text-muted-foreground" />
          <h3 className="text-sm font-medium text-muted-foreground">
            Personnel details
          </h3>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <Label htmlFor="resignation-full-name" className="mb-1 block text-xs text-muted-foreground">Full name</Label>
            <EmployeeNameInput
              id="resignation-full-name"
              value={personnelName}
              maxLength={INPUT_LIMITS.name}
              onChange={setPersonnelName}
              onEmployeeSelect={(employee) =>
                setPersonnelFileUrl(employee.personnelFileUrl)
              }
              placeholder="John Smith"
              className="border-border bg-surface-raised text-foreground placeholder:text-muted-foreground"
            />
          </div>

          <div>
            <Label id="resignation-discharge-type-label" className="mb-1 block text-xs text-muted-foreground">
              Discharge type
            </Label>
            <div role="group" aria-labelledby="resignation-discharge-type-label" className="flex gap-1.5">
              {(["Honorable", "Dishonorable"] as const).map((type) => (
                <button
                  key={type}
                  onClick={() => setDischargeType(type)}
                  className={`flex-1 rounded-md border px-3 py-2 text-sm font-medium transition-colors ${
                    dischargeType === type
                      ? type === "Honorable"
                        ? "border-emerald-300/40 dark:border-emerald-500/40 bg-emerald-100 dark:bg-[color-mix(in_oklch,var(--color-emerald-500)_20%,var(--surface))] text-emerald-700 dark:text-emerald-300"
                        : "border-red-300/40 dark:border-red-500/40 bg-red-100 dark:bg-[color-mix(in_oklch,var(--color-red-500)_20%,var(--surface))] text-red-700 dark:text-red-300"
                      : "border-border bg-surface-raised text-muted-foreground hover:bg-surface-hover hover:text-foreground"
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>
          <div>
            <Label htmlFor="resignation-discharge-date" className="mb-1 block text-xs text-muted-foreground">
              Discharge date
            </Label>
            <div className="flex gap-1.5">
              <Input
                id="resignation-discharge-date"
                value={dischargeDate}
                maxLength={INPUT_LIMITS.short}
                onChange={(e) => setDischargeDate(e.target.value.toUpperCase())}
                placeholder="DD/MMM/YYYY"
                className="flex-1 border-border bg-surface-raised font-mono text-foreground placeholder:text-muted-foreground"
              />
              <Button
                type="button"
                size="sm"
                variant="secondary"
                onClick={() => setDischargeDate(getCurrentDateShort())}
                className="shrink-0 font-mono text-xs"
                title="Copy today's date"
              >
                Today
              </Button>
            </div>
          </div>
          <div className="sm:col-span-2">
            <Label htmlFor="resignation-discharge-reason" className="mb-1 block text-xs text-muted-foreground">
              Discharge reason / justification
            </Label>
            <Input
              id="resignation-discharge-reason"
              value={dischargeReason}
              maxLength={INPUT_LIMITS.text}
              onChange={(e) => setDischargeReason(e.target.value)}
              placeholder="Reason for discharge"
              className="border-border bg-surface-raised text-foreground placeholder:text-muted-foreground"
            />
          </div>
          <div className="sm:col-span-2">
            <Label htmlFor="resignation-personnel-file-url" className="mb-1 block text-xs text-muted-foreground">
              Personnel file URL
            </Label>
            <Input
              id="resignation-personnel-file-url"
              type="url"
              value={personnelFileUrl}
              maxLength={INPUT_LIMITS.url}
              onChange={(e) => setPersonnelFileUrl(e.target.value)}
              placeholder="https://gov.eclipse-rp.net/viewtopic.php?..."
              className="border-border bg-surface-raised text-foreground placeholder:text-muted-foreground"
            />
          </div>
          <div className="sm:col-span-2">
            <Label htmlFor="resignation-post-url" className="mb-1 block text-xs text-muted-foreground">
              Resignation post URL
            </Label>
            <Input
              id="resignation-post-url"
              value={resignationPostUrl}
              maxLength={INPUT_LIMITS.url}
              onChange={(e) => setResignationPostUrl(e.target.value)}
              placeholder="https://gov.eclipse-rp.net/viewtopic.php?t=..."
              className="border-border bg-surface-raised text-foreground placeholder:text-muted-foreground"
            />
            <p className="mt-1 text-[11px] text-muted-foreground">
              In case of termination, use their Employee Adjustment link
              instead.
            </p>
          </div>
          <div className="sm:col-span-2">
            <Label htmlFor="resignation-rp-link" className="mb-1 block text-xs text-muted-foreground">
              RP of discharge link
            </Label>
            <Input
              id="resignation-rp-link"
              value={dischargeRpLink}
              maxLength={INPUT_LIMITS.url}
              onChange={(e) => setDischargeRpLink(e.target.value)}
              placeholder="https://..."
              className="border-border bg-surface-raised text-foreground placeholder:text-muted-foreground"
            />
          </div>
        </div>
      </div>

      {/* Employee Rank */}
      <PromotionRankSelect
        value={employeeRankValue}
        onChange={setEmployeeRank}
        ranks={rankOrderHighToLow}
        order="high-to-low"
        label="Employee rank"
      />

      {/* Procedure Checklist */}
      <div className="panel-inner p-5">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ListChecks className="h-4 w-4 text-muted-foreground" />
            <h3 className="text-sm font-medium text-muted-foreground">
              Procedure checklist
            </h3>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={resetChecklists}
            className="text-muted-foreground hover:text-foreground"
          >
            <RotateCcw className="mr-1 h-3 w-3" />
            Reset all
          </Button>
        </div>
        <ol className="space-y-2">
          {icSteps.map((step) => {
            const isDone = completedSteps.includes(step.id);
            const Icon = step.icon;
            return (
              <li
                key={step.id}
                className={`rounded-lg border bg-background p-4 transition-colors ${
                  step.warning
                    ? "border-red-300/20 dark:border-red-500/20 hover:border-red-500/40"
                    : "border-border hover:border-border"
                }`}
              >
                <div className="flex items-start gap-3">
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={isDone}
                    onClick={() => toggleStep(step.id)}
                    className={`mt-0.5 transition-colors ${
                      step.warning
                        ? "text-red-600/70 dark:text-red-400/70 hover:text-red-300"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {isDone ? (
                      <CheckSquare className="h-5 w-5" />
                    ) : (
                      <Square className="h-5 w-5" />
                    )}
                  </button>
                  <div className="flex-1">
                    <p
                      className={`text-sm font-medium ${
                        isDone
                          ? "text-muted-foreground line-through"
                          : step.warning
                            ? "text-red-700 dark:text-red-300"
                            : "text-foreground"
                      }`}
                    >
                      {step.label}
                    </p>
                    {step.subItems && !isDone && (
                      <ul className="mt-2 space-y-1.5 border-l border-border pl-3">
                        {step.subItems.map((sub) => (
                          <li key={sub.id} className="text-xs text-muted-foreground">
                            {sub.label}
                            {sub.copyText && (
                              <button
                                onClick={() => {
                                  if (detailsError()) return;
                                  copyBBCode({
                                    bbCodeText: sub.copyText!,
                                    post: {
                                      feature: "the resignation processor",
                                      url: pickPostTarget(null, resignationPostUrl),
                                    },
                                  });
                                }}
                                className="ml-2 inline-flex items-center gap-1 rounded-md border border-border bg-surface-raised px-2 py-0.5 text-[10px] text-muted-foreground transition-colors hover:bg-surface-hover hover:text-foreground"
                              >
                                <Copy className="h-3 w-3" />
                                {sub.copyLabel || "Copy"}
                              </button>
                            )}
                          </li>
                        ))}
                      </ul>
                    )}
                    {step.note && !isDone && (
                      <p className="mt-2 text-xs font-medium text-red-600 dark:text-red-400">
                        {step.note}
                      </p>
                    )}
                    {!isDone &&
                      (step.copyText ||
                        step.titleText ||
                        step.action ||
                        step.secondaryAction) && (
                        <div className="mt-2 flex flex-wrap gap-2">
                          {step.copyText && (
                            <button
                              onClick={() => {
                                if (detailsError()) return;
                                copyBBCode({
                                  bbCodeText: step.copyText!,
                                    post: {
                                      subject: step.titleText,
                                      feature: "the resignation processor",
                                      // The resignation post link is on the same
                                      // card, and that topic is where the
                                      // paperwork is filed.
                                      url: pickPostTarget(
                                        step.action?.url,
                                        resignationPostUrl,
                                      ),
                                    },
                                  });
                              }}
                              className="inline-flex items-center gap-1.5 rounded-md border border-border bg-surface-raised px-2.5 py-1 text-xs text-muted-foreground transition-colors hover:bg-surface-hover hover:text-foreground"
                            >
                              <Copy className="h-3 w-3" />
                              {step.copyLabel || "Copy BBCode"}
                            </button>
                          )}
                          {step.titleText && (
                            <button
                              onClick={() => {
                                if (detailsError()) return;
                                // The whole step goes over, not just the title: the
                                // member pastes this half by hand, and the extension
                                // fills a posting page's subject and body together.
                                handOffForumPost(
                                  {
                                    subject: step.titleText,
                                    url: pickPostTarget(
                                      step.action?.url,
                                      resignationPostUrl,
                                    ),
                                    feature: "the resignation processor",
                                  },
                                  step.copyText ?? step.titleText!,
                                );
                                copyPlain(step.titleText!);
                              }}
                              className="inline-flex items-center gap-1.5 rounded-md border border-emerald-300/30 dark:border-emerald-500/30 bg-emerald-50 dark:bg-[color-mix(in_oklch,var(--color-emerald-500)_10%,var(--surface))] px-2.5 py-1 text-xs text-emerald-700 dark:text-emerald-300 transition-colors hover:bg-[color-mix(in_oklch,var(--color-emerald-500)_20%,var(--surface))] hover:text-emerald-800 dark:hover:text-emerald-200"
                            >
                              <Copy className="h-3 w-3" />
                              Copy Title
                            </button>
                          )}
                          {step.action && (
                            <a
                              href={step.action.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              // One click does the whole step: the body (and its
                              // title, when the step has one) is copied and the
                              // page opens with the extension ready to fill both.
                              onClick={(event) => {
                                // The discharge details belong in the file's
                                // first-post editor, so keep this as a direct open.
                                if (step.id === "personnel-file") return;
                                if (!step.copyText) return;
                                if (detailsError()) {
                                  event.preventDefault();
                                  return;
                                }
                                copyBBCodeForOpenLink({
                                  bbCodeText: step.copyText,
                                  url: step.action!.url,
                                  post: {
                                    subject: step.titleText,
                                    url: pickPostTarget(
                                      step.action!.url,
                                      resignationPostUrl,
                                    ),
                                    feature: "the resignation processor",
                                  },
                                });
                              }}
                              className="inline-flex items-center gap-1.5 rounded-md border border-indigo-300/30 dark:border-indigo-500/30 bg-indigo-50 dark:bg-[color-mix(in_oklch,var(--color-indigo-500)_10%,var(--surface))] px-2.5 py-1 text-xs text-indigo-700 dark:text-indigo-300 transition-colors hover:bg-[color-mix(in_oklch,var(--color-indigo-500)_20%,var(--surface))] hover:text-indigo-800 dark:hover:text-indigo-200"
                            >
                              <ExternalLink className="h-3 w-3" />
                              {step.action.label}
                            </a>
                          )}
                          {step.secondaryAction && (
                            <a
                              href={step.secondaryAction.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 rounded-md border border-indigo-300/30 dark:border-indigo-500/30 bg-indigo-50 dark:bg-[color-mix(in_oklch,var(--color-indigo-500)_10%,var(--surface))] px-2.5 py-1 text-xs text-indigo-700 dark:text-indigo-300 transition-colors hover:bg-[color-mix(in_oklch,var(--color-indigo-500)_20%,var(--surface))] hover:text-indigo-800 dark:hover:text-indigo-200"
                            >
                              <ExternalLink className="h-3 w-3" />
                              {step.secondaryAction.label}
                            </a>
                          )}
                        </div>
                      )}
                  </div>
                  <Icon className="h-4 w-4 shrink-0 text-muted-foreground" />
                </div>
              </li>
            );
          })}
        </ol>
      </div>

      {/* OOC Checklist */}
      <div className="panel-inner p-5">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <MessageSquare className="h-4 w-4 text-muted-foreground" />
            <h3 className="text-sm font-medium text-muted-foreground">
              (( Out-of-Character checklist ))
            </h3>
          </div>
          <span className="text-xs text-muted-foreground">
            {completedOocCount}/{oocItems.length}
          </span>
        </div>
        <ol className="space-y-2">
          {oocItems.map((item) => {
            const isDone = completedOoc.includes(item.id);
            const Icon = item.icon;
            return (
              <li
                key={item.id}
                className="rounded-xl border border-border bg-surface-raised p-4 transition-colors hover:border-primary/30"
              >
                <div className="flex items-start gap-3">
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={isDone}
                    onClick={() => toggleOoc(item.id)}
                    className="mt-0.5 text-muted-foreground transition-colors hover:text-foreground"
                  >
                    {isDone ? (
                      <CheckSquare className="h-5 w-5" />
                    ) : (
                      <Square className="h-5 w-5" />
                    )}
                  </button>
                  <div className="flex-1">
                    <p
                      className={`text-sm leading-relaxed ${
                        isDone ? "text-muted-foreground line-through" : "text-foreground"
                      }`}
                    >
                      {item.label}
                    </p>
                    {item.note && !isDone && (
                      <p className="mt-1 text-xs text-muted-foreground">{item.note}</p>
                    )}
                    {!isDone && (item.copyText || item.action) && (
                      <div className="mt-2 flex flex-wrap gap-2">
                        {item.copyText && (
                          <button
                            onClick={() => {
                              if (detailsError()) return;
                              copyBBCode({
                                bbCodeText: item.copyText!,
                                  post: {
                                    feature: "the resignation processor",
                                    url: pickPostTarget(
                                      item.action?.url,
                                      resignationPostUrl,
                                    ),
                                  },
                                });
                            }}
                            className="inline-flex items-center gap-1.5 rounded-md border border-border bg-surface-raised px-2.5 py-1 text-xs text-muted-foreground transition-colors hover:bg-surface-hover hover:text-foreground"
                          >
                            <Copy className="h-3 w-3" />
                            {item.copyLabel || "Copy"}
                          </button>
                        )}
                        {item.action && (
                          <a
                            href={item.action.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            // One click does the step and opens its page, so that
                            // page pastes the post in once.
                            onClick={() => {
                              if (!item.copyText) return;
                              handOffAndOpenForumPost(
                                {
                                  url: pickPostTarget(
                                    item.action!.url,
                                    resignationPostUrl,
                                  ),
                                  feature: "the resignation processor",
                                },
                                item.copyText,
                              );
                            }}
                            className="inline-flex items-center gap-1.5 rounded-md border border-indigo-300/30 dark:border-indigo-500/30 bg-indigo-50 dark:bg-[color-mix(in_oklch,var(--color-indigo-500)_10%,var(--surface))] px-2.5 py-1 text-xs text-indigo-700 dark:text-indigo-300 transition-colors hover:bg-[color-mix(in_oklch,var(--color-indigo-500)_20%,var(--surface))] hover:text-indigo-800 dark:hover:text-indigo-200"
                          >
                            <ExternalLink className="h-3 w-3" />
                            {item.action.label}
                          </a>
                        )}
                      </div>
                    )}
                  </div>
                  <Icon className="h-4 w-4 shrink-0 text-muted-foreground" />
                </div>
              </li>
            );
          })}
        </ol>
      </div>

      {/* Quick Links */}
      <div className="panel-inner p-5">
        <h3 className="mb-3 text-sm font-medium text-muted-foreground">Quick links</h3>
        <div className="flex flex-wrap gap-2">
          <a
            href={personnelFileUrl || "https://gov.eclipse-rp.net/viewforum.php?f=605"}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-md border border-border bg-surface-raised px-2.5 py-1 text-xs text-muted-foreground transition-colors hover:bg-surface-hover hover:text-foreground"
          >
            <ExternalLink className="h-3 w-3" />
            {personnelFileUrl ? "Employee File" : "Personnel Files"}
          </a>
          <a
            href="https://gov.eclipse-rp.net/viewforum.php?f=573"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-md border border-border bg-surface-raised px-2.5 py-1 text-xs text-muted-foreground transition-colors hover:bg-surface-hover hover:text-foreground"
          >
            <ExternalLink className="h-3 w-3" />
            Employee Adjustments
          </a>
          <a
            href="https://gov.eclipse-rp.net/viewtopic.php?t=9497"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-md border border-border bg-surface-raised px-2.5 py-1 text-xs text-muted-foreground transition-colors hover:bg-surface-hover hover:text-foreground"
          >
            <ExternalLink className="h-3 w-3" />
            Staff Roster
          </a>
          <a
            href={DASHBOARD_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-md border border-border bg-surface-raised px-2.5 py-1 text-xs text-muted-foreground transition-colors hover:bg-surface-hover hover:text-foreground"
          >
            <ExternalLink className="h-3 w-3" />
            Dashboard
          </a>
        </div>
      </div>
    </div>
  );
}
