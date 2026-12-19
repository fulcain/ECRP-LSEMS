"use client";

import { Button } from "@/components/ui/button";
import {
  CheckSquare,
  Copy,
  ExternalLink,
  ListChecks,
  MessageSquare,
  RotateCcw,
  Square,
} from "lucide-react";
import Link from "next/link";
import { useMedic } from "@/app/context/MedicContext";
import { handleContractAction, internalHrefFor } from "./actions";
import type {
  ContractStep,
  ContractWorkflow,
  OOCStep,
} from "./types";
import { validateUrl } from "@/lib/validation";
import { toPersonnelFileEditUrl } from "@/lib/employee-links";

type WorkflowStepsListProps = {
  workflow: ContractWorkflow;
  completedSteps: string[];
  completedOocSteps: string[];
  onToggleStep: (stepId: string) => void;
  onToggleOocStep: (stepId: string) => void;
  onReset: () => void;
  personnelName: string;
  dateHired: string;
  phone: string;
  employeeNumber: string;
  employeeProfileLink: string;
  personnelFileLink: string;
  badgeNumber: string;
};

export function WorkflowStepsList({
  workflow,
  completedSteps,
  completedOocSteps,
  onToggleStep,
  onToggleOocStep,
  onReset,
  personnelName,
  dateHired,
  phone,
  employeeNumber,
  employeeProfileLink,
  personnelFileLink,
  badgeNumber,
}: WorkflowStepsListProps) {
  return (
    <div className="rounded-xl border border-border bg-surface p-5">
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
          onClick={onReset}
          className="text-muted-foreground hover:text-foreground"
          title="Clears both the procedure checklist and the OOC checklist for this contract type"
        >
          <RotateCcw className="mr-1 h-3 w-3" />
          Reset all
        </Button>
      </div>

      <ol className="space-y-2">
        {workflow.steps.map((step) => (
          <StepRow
            key={step.id}
            step={step}
            isDone={completedSteps.includes(step.id)}
            onToggle={() => onToggleStep(step.id)}
            personnelName={personnelName}
            dateHired={dateHired}
            phone={phone}
            employeeNumber={employeeNumber}
            employeeProfileLink={employeeProfileLink}
            personnelFileLink={personnelFileLink}
            employeeFileEditMode={workflow.value === "emt-p"}
            badgeNumber={badgeNumber}
          />
        ))}
      </ol>

      <div className="mt-6 mb-4 flex items-center gap-2 border-t border-border pt-5">
        <MessageSquare className="h-4 w-4 text-muted-foreground" />
        <h3 className="text-sm font-medium text-muted-foreground">
          (( Out-of-Character checklist ))
        </h3>
      </div>

      <ol className="space-y-2">
        {workflow.oocList.map((item) => (
          <OOCRow
            key={item.id}
            item={item}
            isDone={completedOocSteps.includes(item.id)}
            onToggle={() => onToggleOocStep(item.id)}
          />
        ))}
      </ol>
    </div>
  );
}

type StepRowProps = {
  step: ContractStep;
  isDone: boolean;
  onToggle: () => void;
  personnelName: string;
  dateHired: string;
  phone: string;
  employeeNumber: string;
  employeeProfileLink: string;
  personnelFileLink: string;
  employeeFileEditMode: boolean;
  badgeNumber: string;
};

const METADATA_LABELS: Record<string, string> = {
  employeeProfileLink: "Employee Profile Link",
  personnelFileLink: "Personnel File Link",
  badgeNumber: "Badge Number",
  personnelFileNumber: "Personnel File Number",
};

function employeeProfileNumber(link: string): string | null {
  try {
    return new URL(link).searchParams.get("u");
  } catch {
    return null;
  }
}

function StepRow({
  step,
  isDone,
  onToggle,
  personnelName,
  dateHired,
  phone,
  employeeNumber,
  employeeProfileLink,
  personnelFileLink,
  employeeFileEditMode,
  badgeNumber,
}: StepRowProps) {
  // The supervisor's own rank, name and signature fill the signature lines, so
  // they come from the Staff Page rather than being typed into the card again.
  const { medicCredentials } = useMedic();
  const trimmedName = personnelName.trim();
  const passedName = trimmedName.length > 0 ? trimmedName : null;
  const metadata = {
    dateHired: dateHired || null,
    phone: phone || null,
    employeeNumber: employeeNumber || null,
    employeeProfileLink: employeeProfileLink || null,
    personnelFileLink: personnelFileLink || null,
    badgeNumber: employeeProfileNumber(employeeProfileLink) ?? badgeNumber ?? null,
    personnelFileNumber: employeeProfileNumber(employeeProfileLink),
  };
  const employeeFileUrl =
    personnelFileLink.trim() &&
    validateUrl(personnelFileLink, "Personnel file link", { required: false }).ok
      ? personnelFileLink.trim()
      : "";
  const employeeFileEditUrl = employeeFileEditMode
    ? toPersonnelFileEditUrl(employeeFileUrl)
    : undefined;
  const employeeFileActionUrl = employeeFileEditUrl ?? employeeFileUrl;
  const refersToPersonnelFile = /personnel file/i.test(
    `${step.title} ${step.description}`,
  );
  const createsPersonnelFile = /\b(create|generate|new)\b/i.test(step.title);
  const hasPersonnelFileIndexAction = step.actions.some(
    (action) =>
      action.url?.includes("viewforum.php?f=605") &&
      (employeeFileEditMode || !action.copyText),
  );
  const showEmployeeFileShortcut =
    Boolean(employeeFileUrl) &&
    refersToPersonnelFile &&
    !createsPersonnelFile &&
    !hasPersonnelFileIndexAction;

  return (
    <li className="rounded-lg border border-border bg-background/50 p-4 transition-colors hover:border-border">
      <div className="flex items-start gap-3">
        <button
          type="button"
          role="checkbox"
          aria-checked={isDone}
          aria-label={
            isDone ? "Mark step as incomplete" : "Mark step as complete"
          }
          onClick={onToggle}
          className="mt-0.5 text-muted-foreground transition-colors hover:text-foreground"
        >
          {isDone ? (
            <CheckSquare className="h-5 w-5" />
          ) : (
            <Square className="h-5 w-5" />
          )}
        </button>
        <div className="flex-1">
          <h4
            className={`text-sm font-medium ${
              isDone ? "text-muted-foreground line-through" : "text-foreground"
            }`}
          >
            {step.title}
          </h4>
          <p
            className={`mt-1 text-sm ${
              isDone ? "text-muted-foreground line-through" : "text-muted-foreground"
            }`}
          >
            {step.description}
          </p>

          {(step.actions.length > 0 || showEmployeeFileShortcut) && (
            <div className="mt-2 flex flex-wrap gap-2">
              {step.actions.map((action, idx) => {
                if (action.internal) {
                  return (
                    <Link
                      key={idx}
                      // A step that leads into one of the app's own tools carries
                      // the applicant it is working on (`{{applicantName}}`), so
                      // the next page does not ask for the name again.
                      href={internalHrefFor(action.internal.href, passedName)}
                      className="inline-flex items-center gap-1.5 rounded-md border border-border bg-surface px-2.5 py-1 text-xs text-muted-foreground transition-colors hover:bg-surface-hover hover:text-foreground"
                    >
                      {action.label}
                    </Link>
                  );
                }
                const opensPersonnelFilesIndex = action.url?.includes(
                  "viewforum.php?f=605",
                );
                const useEmployeeFileAction =
                  opensPersonnelFilesIndex &&
                  employeeFileUrl &&
                  (employeeFileEditMode || !action.copyText);
                const resolvedAction = useEmployeeFileAction
                  ? {
                      ...action,
                      label: action.copyText
                        ? action.label
                        : employeeFileEditUrl
                          ? "Edit Employee File"
                          : "Open Employee File",
                      url: employeeFileActionUrl,
                    }
                  : action;
                const requiredMissing = (action.requiresMetadata ?? []).filter(
                  (key) => !metadata[key],
                );
                const nameMissing = !!(action.requiresName && !passedName);
                const missingLabels = [
                  ...(nameMissing ? ["Applicant Name"] : []),
                  ...requiredMissing.map((key) => METADATA_LABELS[key]),
                ];
                const disabled = missingLabels.length > 0;
                const className = `inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs transition-colors ${
                  disabled
                    ? "cursor-not-allowed border-border bg-background text-muted-foreground"
                    : "border-border bg-surface text-muted-foreground hover:bg-surface-hover hover:text-foreground"
                }`;
                const title = disabled
                  ? `${missingLabels.join(", ")} required to enable`
                  : resolvedAction.description;
                const content = (
                  <>
                    {resolvedAction.copyText ? (
                      <Copy className="h-3 w-3" />
                    ) : (
                      <ExternalLink className="h-3 w-3" />
                    )}
                    {resolvedAction.label}
                  </>
                );
                const runAction = () =>
                  handleContractAction(resolvedAction, passedName, metadata, {
                    name: medicCredentials.name,
                    rank: medicCredentials.rank,
                    signature: medicCredentials.signature,
                  });
                // Anything that opens a page is a real link: the browser opens
                // it natively, so pop-up blockers never get involved (a
                // window.open from a button can be blocked). The click handler
                // only copies the post and hands it to the extension.
                if (resolvedAction.url && !disabled) {
                  return (
                    <a
                      key={idx}
                      href={resolvedAction.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => {
                        void runAction();
                      }}
                      className={className}
                      title={title}
                    >
                      {content}
                    </a>
                  );
                }
                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={disabled}
                    onClick={() => {
                      if (disabled) return;
                      void runAction();
                    }}
                    className={className}
                    title={title}
                  >
                    {content}
                  </button>
                );
              })}
              {showEmployeeFileShortcut && (
                <a
                  href={employeeFileActionUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-md border border-border bg-surface px-2.5 py-1 text-xs text-muted-foreground transition-colors hover:bg-surface-hover hover:text-foreground"
                >
                  <ExternalLink className="h-3 w-3" />
                  {employeeFileEditUrl
                    ? "Edit Employee File"
                    : "Open Employee File"}
                </a>
              )}
            </div>
          )}
          {(() => {
            const missingLabels: string[] = [];
            for (const action of step.actions) {
              if (action.requiresName && !passedName) {
                missingLabels.push("Applicant Name");
              }
              for (const key of action.requiresMetadata ?? []) {
                if (!metadata[key]) {
                  missingLabels.push(METADATA_LABELS[key]);
                }
              }
            }
            const unique = Array.from(new Set(missingLabels));
            if (unique.length === 0) return null;
            return (
              <p className="mt-2 text-xs text-amber-600/90 dark:text-amber-400/90">
                Fill in the {unique.join(", ")} to enable copying.
              </p>
            );
          })()}
        </div>
      </div>
    </li>
  );
}

type OOCRowProps = {
  item: OOCStep;
  isDone: boolean;
  onToggle: () => void;
};

function OOCRow({ item, isDone, onToggle }: OOCRowProps) {
  return (
    <li className="rounded-lg border border-border bg-background/50 p-4 transition-colors hover:border-border">
      <div className="flex items-start gap-3">
        <button
          type="button"
          role="checkbox"
          aria-checked={isDone}
          aria-label={
            isDone ? "Mark OOC step as incomplete" : "Mark OOC step as complete"
          }
          onClick={onToggle}
          className="mt-0.5 text-muted-foreground transition-colors hover:text-foreground"
        >
          {isDone ? (
            <CheckSquare className="h-5 w-5" />
          ) : (
            <Square className="h-5 w-5" />
          )}
        </button>
        <p
          className={`flex-1 text-sm leading-relaxed ${
            isDone ? "text-muted-foreground line-through" : "text-foreground"
          }`}
        >
          {item.label}
        </p>
      </div>
    </li>
  );
}
