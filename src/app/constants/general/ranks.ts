/**
 * The LSEMS rank ladder, in one place.
 *
 * A ladder rung is only what makes it a *rung*: its alias, its promotion key
 * and its short label. Its snowflake and its display name come from the
 * registry in `src/configs/roles.ts`, so a rank's id and the text people read
 * are declared once for the whole app.
 *
 * Declaration order is the hierarchy: HIGHEST first. `getHighestRank` walks it
 * top-down, and rank dropdowns render it as-is, so reordering this array
 * reorders the whole app at once.
 */

import { ROLES } from "@/configs/roles";

/** A rank's insignia, stored under `public/ranks/<alias>.png`. */
export type RankInsignia = {
  src: string;
  width: number;
  height: number;
};

type LadderRank = {
  /** Registry alias in `src/configs/roles.ts`. */
  alias: string;
  /** Promotion-ladder key (`emt-b`). Omitted for ranks outside the ladder. */
  key?: string;
  /** Compact form shown on badges and used when parsing pasted rank text. */
  shortLabel: string;
  /** The rank's own colour, used wherever the app shows a rank badge. */
  color: string;
  /** The rank's insignia, if it has one. */
  insignia?: RankInsignia;
};

const LADDER = [
  { alias: "ChiefOfEMS", key: "chief", shortLabel: "Chief", color: "#c22121", insignia: { src: "/ranks/ChiefOfEMS.png", width: 126, height: 124 } },
  { alias: "AssistantChiefOfEMS", key: "assistant-chief", shortLabel: "Assistant Chief", color: "#ca0000", insignia: { src: "/ranks/AssistantChiefOfEMS.png", width: 126, height: 84 } },
  { alias: "DeputyChiefOfEMS", key: "deputy-chief", shortLabel: "Deputy Chief", color: "#e60f11", insignia: { src: "/ranks/DeputyChiefOfEMS.png", width: 126, height: 44 } },
  // A position people hold, not a rung - so it carries no promotion key.
  { alias: "Consultant", shortLabel: "Consultant", color: "#c4a36a" },
  { alias: "Commander", key: "commander", shortLabel: "Commander", color: "#ec3737", insignia: { src: "/ranks/Commander.png", width: 44, height: 47 } },
  { alias: "Captain", key: "captain", shortLabel: "Captain", color: "#fd4242", insignia: { src: "/ranks/Captain.png", width: 41, height: 44 } },
  { alias: "Lieutenant", key: "lieutenant", shortLabel: "Lieutenant", color: "#ff6161", insignia: { src: "/ranks/Lieutenant.png", width: 17, height: 44 } },
  { alias: "LeadParamedic", key: "lead-paramedic", shortLabel: "Lead Paramedic", color: "#0b58be", insignia: { src: "/ranks/LeadParamedic.png", width: 26, height: 44 } },
  { alias: "SeniorParamedic", key: "senior-paramedic", shortLabel: "Senior Paramedic", color: "#3080e3", insignia: { src: "/ranks/SeniorParamedic.png", width: 27, height: 38 } },
  { alias: "Paramedic", key: "paramedic", shortLabel: "Paramedic", color: "#5091dd", insignia: { src: "/ranks/Paramedic.png", width: 27, height: 35 } },
  { alias: "JuniorParamedic", key: "junior-paramedic", shortLabel: "Junior Paramedic", color: "#add1f8", insignia: { src: "/ranks/JuniorParamedic.png", width: 26, height: 35 } },
  { alias: "MasterEMT", key: "master-emt", shortLabel: "Master", color: "#f26b38", insignia: { src: "/ranks/MasterEMT.png", width: 28, height: 39 } },
  { alias: "EMTP", key: "emt-p", shortLabel: "EMT-P", color: "#f26b38", insignia: { src: "/ranks/EMTP.png", width: 28, height: 39 } },
  { alias: "EMTAdvanced", key: "emt-a", shortLabel: "EMT-A", color: "#d36c0f", insignia: { src: "/ranks/EMTAdvanced.png", width: 28, height: 36 } },
  { alias: "EMTIntermediate", key: "emt-i", shortLabel: "EMT-I", color: "#ec8325", insignia: { src: "/ranks/EMTIntermediate.png", width: 28, height: 38 } },
  { alias: "EMTBasic", key: "emt-b", shortLabel: "EMT-B", color: "#ffa85a", insignia: { src: "/ranks/EMTBasic.png", width: 24, height: 24 } },
  { alias: "EMRTrainee", key: "emr", shortLabel: "EMR", color: "#53d45d", insignia: { src: "/ranks/EMRTrainee.png", width: 24, height: 6 } },
] as const satisfies readonly LadderRank[];

/** Union of rank aliases, e.g. `"Paramedic"`. */
export type LsemsRankName = (typeof LADDER)[number]["alias"];

type PromotionRankEntry = Extract<(typeof LADDER)[number], { key: string }>;

/** Union of promotion-ladder keys, e.g. `"emt-b"`. */
export type PromotionRank = PromotionRankEntry["key"];

/** A resolved rung: what the app reads, with the registry's id and label. */
export type DepartmentRank = {
  alias: LsemsRankName;
  key?: PromotionRank;
  label: string;
  shortLabel: string;
  color: string;
  insignia?: RankInsignia;
  id: string | null;
};

export type LsemsRankEntry = DepartmentRank;

const resolve = (rank: (typeof LADDER)[number]): DepartmentRank => ({
  ...rank,
  label: ROLES[rank.alias].name,
  id: ROLES[rank.alias].id,
});

/** Every rank, highest first, with its display label and snowflake. */
export const LSEMS_RANKS: readonly DepartmentRank[] = LADDER.map(resolve);

const isPromotionRank = (rank: DepartmentRank): rank is DepartmentRank & { key: PromotionRank } =>
  rank.key !== undefined;

/** Ranks on the promotion ladder, highest first. */
export const promotionLadder = LSEMS_RANKS.filter(isPromotionRank);

/**
 * Friendly labels keyed by alias, in hierarchy order. Derived from the
 * registry, so editing a name in `src/configs/roles.ts` is the only edit
 * ever needed.
 */
export const RANK_LABELS = Object.fromEntries(
  LSEMS_RANKS.map((rank) => [rank.alias, rank.label]),
) as Record<LsemsRankName, string>;

/** Rank labels, highest first - directly usable as dropdown options. */
export const rankOptions: readonly string[] = LSEMS_RANKS.map(
  (rank) => rank.label,
);

/** Friendly label for a rank alias - the paperwork dropdown and signature text. */
export function rankLabel(alias: LsemsRankName): string {
  return RANK_LABELS[alias];
}

/** Rank colour keyed by alias. */
export const RANK_COLORS = Object.fromEntries(
  LSEMS_RANKS.map((rank) => [rank.alias, rank.color]),
) as Record<LsemsRankName, string>;

/** Extra spellings a rank can arrive as (a short label, a contract's own name). */
const RANK_COLOR_ALIASES: Record<string, string> = {
  emr: "#53d45d",
  "emt-basic": "#ffa85a",
  emt: "#ffa85a",
  "master emt": "#f26b38",
  "chief of ems": "#c22121",
  "assistant chief": "#ca0000",
  "deputy chief": "#e60f11",
};

/**
 * The colour for a rank, however it is written: alias, display label, short
 * label, or a common spelling. Returns null when nothing matches, so callers
 * can fall back to their own neutral style.
 */
export function rankColorFor(value: string | null | undefined): string | null {
  if (!value) return null;
  const text = value.trim().toLowerCase();
  for (const rank of LSEMS_RANKS) {
    if (
      rank.alias.toLowerCase() === text ||
      rank.label.toLowerCase() === text ||
      rank.shortLabel.toLowerCase() === text ||
      (rank.key && rank.key === text)
    ) {
      return rank.color;
    }
  }
  return RANK_COLOR_ALIASES[text] ?? null;
}

/** Insignia spellings that do not match an alias, label or short label. */
const RANK_INSIGNIA_ALIASES: Record<string, LsemsRankName> = {
  emr: "EMRTrainee",
  "emt-basic": "EMTBasic",
  emt: "EMTBasic",
  "master emt": "MasterEMT",
  "chief of ems": "ChiefOfEMS",
  "chief of lsems": "ChiefOfEMS",
  "deputy chief": "DeputyChiefOfEMS",
  "assistant chief": "AssistantChiefOfEMS",
};

/**
 * The insignia for a rank, matched the same way as its colour. Returns null
 * for ranks without one (for example Consultant).
 */
export function rankInsigniaFor(
  value: string | null | undefined,
): RankInsignia | null {
  if (!value) return null;
  const text = value.trim().toLowerCase();
  for (const rank of LSEMS_RANKS) {
    if (
      rank.alias.toLowerCase() === text ||
      rank.label.toLowerCase() === text ||
      rank.shortLabel.toLowerCase() === text ||
      (rank.key && rank.key === text)
    ) {
      return rank.insignia ?? null;
    }
  }
  const alias = RANK_INSIGNIA_ALIASES[text];
  return alias
    ? LSEMS_RANKS.find((rank) => rank.alias === alias)?.insignia ?? null
    : null;
}
