/**
 * The live permission matrix store.
 *
 * MongoDB is the only store. There is no Vercel Global Config fallback: reads
 * come from MongoDB, writes go to MongoDB, and an unreachable store means the
 * matrix is simply unavailable (the middleware falls back to the registry
 * defaults rather than closing a door).
 */

import { type AccessMatrix } from "@/configs/access-matrix";

function isMongoConfigured(): boolean {
  return Boolean(process.env.MONGODB_URI);
}

/** Whether a matrix can be read at all (the editor shows a setup hint if not). */
export function isMatrixStoreConfigured(): boolean {
  return isMongoConfigured();
}

/** Whether a matrix can be *written* - the editor needs this too. */
export function isMatrixStoreWritable(): boolean {
  return isMongoConfigured();
}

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

/**
 * Read the stored matrix, with MongoDB as the only store.
 */
export async function readAccessMatrixDetailed(): Promise<MatrixRead> {
  if (isMongoConfigured()) {
    try {
      const mod = await import("@/lib/mongo-access-matrix-store");
      return mod.readMongoAccessMatrixDetailed();
    } catch (error) {
      return {
        ok: false,
        reason: "unreadable",
        detail: error instanceof Error ? error.message : String(error),
      };
    }
  }
  return { ok: false, reason: "not-configured" };
}

/** The stored matrix, or `null` when there is none to read. */
export async function readAccessMatrix(): Promise<AccessMatrix | null> {
  const read = await readAccessMatrixDetailed();
  return read.ok ? read.matrix : null;
}

/** Whether the configured store may actually write, checked read-only. */
export async function probeWriteAccess(): Promise<WriteAccess> {
  return isMongoConfigured() ? "ok" : "not-configured";
}

/**
 * Replace the stored matrix in MongoDB.
 *
 * This is a single-document upsert on the `access-matrix` key.
 */
export async function writeAccessMatrix(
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
    const mod = await import("@/lib/mongo-access-matrix-store");
    return mod.writeMongoAccessMatrix(matrix);
  } catch (error) {
    return {
      ok: false,
      reason: "network",
      detail: error instanceof Error ? error.message : String(error),
    };
  }
}

/**
 * The matrix is stored as a single MongoDB document keyed `access-matrix` in
 * the `ecrp_lsems` database's `access_matrix` collection.
 */
