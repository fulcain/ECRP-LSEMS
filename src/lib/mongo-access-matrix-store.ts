/**
 * The live permission matrix, stored in MongoDB.
 *
 * Mirrors the store interface of `access-matrix-store.ts` (Vercel Global
 * Config) so that module can delegate to MongoDB when `MONGODB_URI` is set,
 * falling back to Vercel otherwise.
 *
 * The middleware reads the matrix on every request and runs on the Edge
 * runtime, where the MongoDB driver cannot connect. Nothing here throws: a
 * connection problem reports "unreadable", and the caller falls back to Vercel
 * or the registry defaults.
 */

import {
  sanitizeMatrix,
  type AccessMatrix,
} from "@/configs/access-matrix";

const DATABASE_NAME = "ecrp_lsems";
const COLLECTION_NAME = "access_matrix";
const DOCUMENT_ID = "access-matrix";

export type MatrixRead =
  | { ok: true; matrix: AccessMatrix | null }
  | {
      ok: false;
      reason: "not-configured" | "unreadable";
      detail?: string;
    };

export type WriteAccess = "ok" | "not-configured";

export type MatrixWriteFailure = "not-configured" | "network";

export type MatrixWriteResult =
  | { ok: true }
  | { ok: false; reason: MatrixWriteFailure; detail?: string };

export function isMongoConfigured(): boolean {
  return Boolean(process.env.MONGODB_URI);
}

async function collection() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI is not configured.");

  // The MongoDB driver is not Edge-safe, so import it lazily inside the
  // functions that need it. A failed import or connect is a connection
  // problem reported up as "unreadable", never a crash.
  let MongoClient: unknown;
  try {
    const mod = await import("mongodb");
    MongoClient = mod.MongoClient;
  } catch (error) {
    throw new Error(
      `MongoDB driver unavailable in this runtime: ${error}`,
    );
  }

  const client = new (MongoClient as any)(uri, {
    serverSelectionTimeoutMS: 8_000,
  });
  await client.connect();
  return client.db(DATABASE_NAME).collection(COLLECTION_NAME);
}

export async function readMongoAccessMatrixDetailed(): Promise<MatrixRead> {
  if (!isMongoConfigured()) {
    return { ok: false, reason: "not-configured" };
  }
  try {
    const docs = await (await collection()).findOne({
      _id: DOCUMENT_ID,
    });
    if (!docs) return { ok: true, matrix: null };

    const parsed = sanitizeMatrix(docs.matrix);
    if (!parsed) {
      return {
        ok: false,
        reason: "unreadable",
        detail: `the "${DOCUMENT_ID}" document is not a matrix`,
      };
    }
    return { ok: true, matrix: parsed.matrix };
  } catch (error) {
    return {
      ok: false,
      reason: "unreadable",
      detail: error instanceof Error ? error.message : String(error),
    };
  }
}

export async function readMongoAccessMatrix(): Promise<AccessMatrix | null> {
  const read = await readMongoAccessMatrixDetailed();
  return read.ok ? read.matrix : null;
}

export async function probeMongoWriteAccess(): Promise<WriteAccess> {
  return isMongoConfigured() ? "ok" : "not-configured";
}

export async function writeMongoAccessMatrix(
  matrix: AccessMatrix,
): Promise<MatrixWriteResult> {
  if (!isMongoConfigured()) {
    return {
      ok: false,
      reason: "not-configured",
      detail:
        "Set MONGODB_URI to store the permission matrix in MongoDB.",
    };
  }
  try {
    await (await collection()).updateOne(
      { _id: DOCUMENT_ID },
      { $set: { matrix } },
      { upsert: true },
    );
    return { ok: true };
  } catch (error) {
    return {
      ok: false,
      reason: "network",
      detail: error instanceof Error ? error.message : String(error),
    };
  }
}
