import "server-only";

import { promises as fs } from "node:fs";
import path from "node:path";
import { SAMPLE_BILLBOARDS } from "@/lib/data/sample";
import type { Billboard, InquiryRecord } from "@/lib/types";

export type LocalDb = {
  billboards: Billboard[];
  inquiries: InquiryRecord[];
};

export const LOCAL_DATA_DIR = path.join(process.cwd(), ".data");
export const LOCAL_UPLOADS_DIR = path.join(LOCAL_DATA_DIR, "uploads");
const DB_FILE = path.join(LOCAL_DATA_DIR, "local-db.json");

let queue: Promise<unknown> = Promise.resolve();

function withLock<T>(fn: () => Promise<T>): Promise<T> {
  const next = queue.then(fn, fn);
  queue = next.then(
    () => undefined,
    () => undefined,
  );
  return next;
}

function seedDb(): LocalDb {
  return {
    billboards: JSON.parse(JSON.stringify(SAMPLE_BILLBOARDS)) as Billboard[],
    inquiries: [],
  };
}

async function writeDbRaw(db: LocalDb): Promise<void> {
  await fs.mkdir(LOCAL_DATA_DIR, { recursive: true });
  const payload = JSON.stringify(db, null, 2);
  const tmp = `${DB_FILE}.${process.pid}.${Date.now()}.tmp`;
  try {
    await fs.writeFile(tmp, payload, "utf8");
    await fs.rename(tmp, DB_FILE);
  } catch {
    await fs.writeFile(DB_FILE, payload, "utf8");
    await fs.unlink(tmp).catch(() => undefined);
  }
}

async function readDbRaw(): Promise<LocalDb> {
  await fs.mkdir(LOCAL_DATA_DIR, { recursive: true });
  try {
    const raw = await fs.readFile(DB_FILE, "utf8");
    const parsed = JSON.parse(raw) as Partial<LocalDb>;
    if (parsed && Array.isArray(parsed.billboards)) {
      return {
        billboards: parsed.billboards,
        inquiries: Array.isArray(parsed.inquiries) ? parsed.inquiries : [],
      };
    }
  } catch (error) {
    const code = (error as NodeJS.ErrnoException).code;
    if (code !== "ENOENT") {
      console.error("Local database could not be read, reseeding:", error);
    }
  }
  const seed = seedDb();
  await writeDbRaw(seed);
  return seed;
}

export async function readLocalDb(): Promise<LocalDb> {
  return withLock(readDbRaw);
}

export async function mutateLocalDb<T>(
  mutator: (db: LocalDb) => T | Promise<T>,
): Promise<T> {
  return withLock(async () => {
    const db = await readDbRaw();
    const result = await mutator(db);
    await writeDbRaw(db);
    return result;
  });
}

/** Removes a file previously uploaded through the local fallback storage. */
export async function removeLocalUpload(url: string | null | undefined) {
  if (!url || !url.startsWith("/api/media/")) return;
  const filename = url.slice("/api/media/".length);
  if (!/^[a-zA-Z0-9._-]+$/.test(filename)) return;
  await fs
    .unlink(path.join(LOCAL_UPLOADS_DIR, filename))
    .catch(() => undefined);
}
