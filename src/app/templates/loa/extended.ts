import { LOATemplateDefinition } from "./types";

export const extendedLOATemplate: LOATemplateDefinition = {
  value: "extended",
  label: "LOA Extended",
  accent: "from-orange-500/25 via-amber-500/15 to-transparent",
  border: "border-orange-300/30 dark:border-orange-400/30",
  badge: "bg-orange-100 dark:bg-[color-mix(in_oklch,var(--color-orange-500)_20%,var(--surface))] text-orange-100 ring-1 ring-orange-400/40",
  bannerImg: "https://i.ibb.co/S47sdLwj/FQc3DVG.png",
  divboxColor: "darkorange",
  renderBody: ({
    personnelName,
    title,
    extendedStartDate,
    extendedEndDate,
    extendedNumberOfDays,
    medicName,
    medicRank,
    medicSignature,
  }) => {
    const signatureImg = medicSignature
      ? `[img]${medicSignature}[/img]`
      : `[b]Signature[/b]: [Add your saved signature in Staff Page]`;
    const nameLine = medicName || "[i]Your Name[/i]";
    const rankLine = medicRank || "Operational Rank";
    const displayName = personnelName || "[i]NAME[/i]";

    return `[img]${extendedLOATemplate.bannerImg}[/img]

[divbox=${extendedLOATemplate.divboxColor}][center][b][size=160][color=white]LEAVE OF ABSENCE EXTENDED[/color][/size][/b][/center][/divbox]
[divbox=white]
Dear ${title} ${displayName},

We are pleased to inform you that your request for an extension on your leave of absence has been approved for the duration of [b]${extendedNumberOfDays}[/b] day(s), from ${extendedStartDate} to ${extendedEndDate}.


Sincerely,

${signatureImg}
[size=130][b]${nameLine}[/b][/size]
[size=110][b]${rankLine}[/b][/size]
[i][b]Los Santos Emergency Medical Services[/b][/i]
[/divbox]
[LSEMSfooter][/LSEMSfooter]`;
  },
};
