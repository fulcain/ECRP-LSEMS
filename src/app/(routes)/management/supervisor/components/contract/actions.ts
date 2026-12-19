import { NAME_SPELLINGS, NAME_TOKEN } from "@/app/constants/profile-placeholders";
import { copyBBCode } from "@/app/helpers/copyBBCode";
import { copyBBCodeForOpenLink } from "@/app/helpers/copyBBCodeAndOpenSite";
import { isTitleOnlyText, pickPostTarget } from "@/app/helpers/forumHandoff";
import type { ExternalLink } from "./types";

/**
 * An internal action's declared `href` with the applicant's name put in.
 *
 * A workflow is declared before anybody types a name, so a step that leads to
 * one of the app's own tools - the User Groups tool, which asks who the member
 * is - writes the same `{{applicantName}}` token its copy buttons use, and the
 * renderer fills it in. The name is encoded, because it is going into a query
 * string; a step with no name yet simply carries none.
 */
export function internalHrefFor(
  href: string,
  personnelName: string | null,
): string {
  const name = personnelName?.trim();
  if (!href.includes("{{")) return href;
  return href
    .split("{{applicantName}}")
    .join(name ? encodeURIComponent(name) : "");
}

/** Extra placeholder tokens that carry applicant metadata. */
const METADATA_PLACEHOLDERS = [
  "{{dateHired}}",
  "{{phone}}",
  "{{employeeNumber}}",
  "{{employeeProfileLink}}",
  "{{personnelFileLink}}",
  "{{badgeNumber}}",
  "{{personnelFileNumber}}",
] as const;

/** The Staff Page details a signature line is written from. */
export type MedicValues = {
  name?: string | null;
  rank?: string | null;
  signature?: string | null;
};

type MetadataValues = {
  dateHired: string | null;
  phone: string | null;
  employeeNumber: string | null;
  employeeProfileLink: string | null;
  personnelFileLink: string | null;
  badgeNumber: string | null;
  personnelFileNumber: string | null;
};

/**
 * The supervisor's own details, as the Staff Page holds them. `supervisorName`
 * is the rank and name together ("Senior EMT John Doe"), because that is how a
 * signature block names the supervisor; the dotted tokens are for templates
 * that need the pieces separately. Any token with nothing behind it is left
 * verbatim, so an unfilled Staff Page is visible rather than silently blank.
 */
function medicReplacements(medic?: MedicValues): Array<[string, string]> {
  const name = medic?.name?.trim() ?? "";
  const rank = medic?.rank?.trim() ?? "";
  const signature = medic?.signature?.trim() ?? "";
  return [
    ["{{supervisorName}}", [rank, name].filter(Boolean).join(" ")],
    ["{{medic.name}}", name],
    ["{{medic.rank}}", rank],
    ["{{medic.sig}}", signature],
  ];
}

/**
 * Replace recognised placeholders inside `text` with the supplied values.
 * Unrecognised `{{...}}` tokens - and any token whose value is still empty -
 * are preserved verbatim so the supervisor sees what needs filling in.
 */
function interpolatePlaceholders(
  text: string,
  personnelName: string | null,
  metadata: MetadataValues,
  medic?: MedicValues,
  /** Fill only `{{applicantName}}`, leaving the legacy name spellings alone. */
  canonicalNameOnly = false,
): string {
  let out = text;
  if (personnelName) {
    const spellings = canonicalNameOnly ? [NAME_TOKEN] : NAME_SPELLINGS;
    for (const placeholder of spellings) {
      out = out.split(placeholder).join(personnelName);
    }
  }
  for (const token of METADATA_PLACEHOLDERS) {
    const key = token.slice(2, -2) as keyof typeof metadata;
    const value = metadata[key];
    if (value) {
      out = out.split(token).join(value);
    }
  }
  for (const [token, value] of medicReplacements(medic)) {
    if (value) {
      out = out.split(token).join(value);
    }
  }
  return out;
}

/**
 * Dispatches the right behavior for an `ExternalLink` action:
 *  - copyText + url → copy BBCode to clipboard AND open the URL in a new tab
 *  - copyText only  → copy BBCode to clipboard
 *  - url only       → open the URL in a new tab
 *
 * Recognised placeholders inside `copyText` (and `postTitle`) are replaced
 * before the BBCode is copied: the applicant's name from the Applicant Info
 * card, the metadata fields, and the supervisor's own Staff Page details.
 *
 * The tab itself is never opened here: WorkflowStepsList renders URL actions
 * as real `<a target="_blank">` links, which browsers don't treat as pop-ups.
 * This only copies and hands the post to the extension. It must be called
 * synchronously from the click so the clipboard write starts before the new
 * tab takes focus.
 */
export async function handleContractAction(
  action: ExternalLink,
  personnelName: string | null,
  metadata?: Partial<MetadataValues>,
  medic?: MedicValues,
): Promise<void> {
  const values: MetadataValues = {
    dateHired: metadata?.dateHired ?? null,
    phone: metadata?.phone ?? null,
    employeeNumber: metadata?.employeeNumber ?? null,
    employeeProfileLink: metadata?.employeeProfileLink ?? null,
    personnelFileLink: metadata?.personnelFileLink ?? null,
    badgeNumber: metadata?.badgeNumber ?? null,
    personnelFileNumber: metadata?.personnelFileNumber ?? null,
  };

  if (action.copyText) {
    const interpolated = interpolatePlaceholders(
      action.copyText,
      personnelName,
      values,
      medic,
      action.canonicalNameOnly,
    );
    // A step copies a post body or a bare title line, and the extension wants
    // them in different fields: the title fills the subject, the body the
    // editor. A step that posts both names its title outright; otherwise a line
    // short enough to be a title is treated as one.
    const title = action.postTitle
      ? interpolatePlaceholders(
          action.postTitle,
          personnelName,
          values,
          medic,
          action.canonicalNameOnly,
        )
      : null;
    const titleOnly = !title && isTitleOnlyText(interpolated);
    const post = {
      subject: title ?? (titleOnly ? interpolated : undefined),
      bbcode: titleOnly ? "" : interpolated,
      feature: "a supervisor workflow",
      // Most steps post into the applicant's file, and the member has already
      // pasted that topic's link into the Applicant Info card.
      url: pickPostTarget(action.url, values.personnelFileLink),
    };
    if (action.url) {
      // The link opens the tab; here we hand off to the extension so the
      // opened page pastes the post in, and copy to the clipboard.
      await copyBBCodeForOpenLink({ bbCodeText: interpolated, url: action.url, post });
    } else {
      await copyBBCode({ bbCodeText: interpolated, post });
    }
    return;
  }
  // url-only actions: the link opens the tab itself.
}
