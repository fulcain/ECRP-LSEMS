/**
 * The login log: who entered the website, their rank, and when.
 *
 * Stored in MongoDB beside the paperwork configs, in its own collection so it
 * never touches a division's paperwork document. A Discord sign-in is always
 * recorded; a page visit is recorded when the member has no entry in the last
 * few minutes, so refreshing a page does not fill the table with duplicates
 * while coming back later does leave a row.
 *
 * Nothing here throws into the caller's path: the sign-in route and the app
 * layout both wrap the write, because a logging problem must never stop a
 * member from entering.
 */

import { MongoClient, type Collection } from "mongodb";

import { resolveMemberIdentity } from "@/lib/member-identity";
import { memberDisplayName } from "@/lib/member-name";

const DB_NAME = "ecrp_lsems";
const COLLECTION_NAME = "login_logs";

/** A repeat visit inside this window reuses the entry just recorded. */
export const LOGIN_VISIT_DEDUPE_MS = 15 * 60 * 1000;
/** How many rows the Command page asks for. */
export const LOGIN_LIST_LIMIT = 200;

export type LoginEntry = {
  id: string;
  discordId: string;
  name: string;
  /** The member's highest department rank, or empty when none was detected. */
  rank: string;
  /** When the login happened, in UTC (ISO). */
  at: string;
};

export type LoginSession = {
  discordId: string;
  username: string;
  globalName?: string | null;
  nick?: string | null;
  roles: readonly string[];
};

declare global {
  var loginLogMongo: Promise<MongoClient> | undefined;
  var loginLogIndexes: Promise<unknown> | undefined;
}

export function isLoginLogStoreConfigured(): boolean {
  return Boolean(process.env.MONGODB_URI);
}

function client(): Promise<MongoClient> {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI is not configured.");
  global.loginLogMongo ??= new MongoClient(uri, {
    serverSelectionTimeoutMS: 8_000,
  })
    .connect()
    .catch((error: unknown) => {
      global.loginLogMongo = undefined;
      throw error;
    });
  return global.loginLogMongo;
}

async function collection(): Promise<Collection<LoginEntry>> {
  const entries = (await client()).db(DB_NAME).collection<LoginEntry>(COLLECTION_NAME);
  if (!global.loginLogIndexes) {
    global.loginLogIndexes = Promise.all([
      entries.createIndex({ at: -1 }),
      entries.createIndex({ discordId: 1, at: -1 }),
    ]).catch(() => {
      global.loginLogIndexes = undefined;
    });
  }
  await global.loginLogIndexes;
  return entries;
}

/** The member's IC name, the same name the sidebar shows: nickname, then global name, then username. */
export function loginName(session: LoginSession): string {
  const name = memberDisplayName(session) ?? session.username;
  return name.slice(0, 80);
}

export function loginRank(roles: readonly string[]): string {
  return resolveMemberIdentity(roles).rankLabel ?? "";
}

async function insertEntry(
  entries: Collection<LoginEntry>,
  session: LoginSession,
): Promise<void> {
  await entries.insertOne({
    id: crypto.randomUUID(),
    discordId: session.discordId,
    name: loginName(session),
    rank: loginRank(session.roles),
    at: new Date().toISOString(),
  });
}

/**
 * Record that the member signed in. Pass `dedupeMs` to skip the write when the
 * same member already has a newer entry - used for page visits, not sign-ins.
 */
export async function recordLogin(
  session: LoginSession,
  options?: { dedupeMs?: number },
): Promise<void> {
  if (!isLoginLogStoreConfigured()) return;
  const entries = await collection();
  if (options?.dedupeMs) {
    const latest = await entries
      .find({ discordId: session.discordId })
      .sort({ at: -1 })
      .limit(1)
      .toArray();
    const latestAt = latest[0] ? Date.parse(latest[0].at) : NaN;
    if (
      Number.isFinite(latestAt) &&
      Date.now() - latestAt < options.dedupeMs
    ) {
      return;
    }
  }
  await insertEntry(entries, session);
}

/** Record a page visit unless this member already has a recent entry. */
export async function recordVisit(session: LoginSession): Promise<void> {
  return recordLogin(session, { dedupeMs: LOGIN_VISIT_DEDUPE_MS });
}

export type LoginRead =
  | { ok: true; entries: LoginEntry[] }
  | { ok: false; reason: "not-configured" | "unreadable"; detail?: string };

function toEntry(value: unknown): LoginEntry | null {
  if (!value || typeof value !== "object") return null;
  const raw = value as Record<string, unknown>;
  if (
    typeof raw.discordId !== "string" ||
    typeof raw.name !== "string" ||
    typeof raw.at !== "string" ||
    Number.isNaN(new Date(raw.at).getTime())
  ) {
    return null;
  }
  return {
    id: typeof raw.id === "string" ? raw.id : raw.at,
    discordId: raw.discordId,
    name: raw.name.slice(0, 80),
    rank: typeof raw.rank === "string" ? raw.rank.slice(0, 80) : "",
    at: raw.at,
  };
}

/** The newest login entries first, or the reason the store could not be read. */
export async function readLoginEntries(
  limit: number = LOGIN_LIST_LIMIT,
): Promise<LoginRead> {
  if (!isLoginLogStoreConfigured()) {
    return { ok: false, reason: "not-configured" };
  }
  try {
    const entries = await collection();
    const safeLimit = Math.min(Math.max(1, Math.trunc(limit)), 1000);
    const rows = await entries
      .find({}, { projection: { _id: 0 } })
      .sort({ at: -1 })
      .limit(safeLimit)
      .toArray();
    return {
      ok: true,
      entries: rows
        .map(toEntry)
        .filter((entry): entry is LoginEntry => entry !== null),
    };
  } catch (error) {
    return { ok: false, reason: "unreadable", detail: String(error) };
  }
}
