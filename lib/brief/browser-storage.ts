import { DEFAULT_BRIEF, LOCAL_STORAGE_KEY, MAX_FILE_SIZE_BYTES } from "./constants";
import type { AttachmentBucket, BriefData, BriefFileMeta, PersistedBriefState, StoredBriefFile } from "./types";

const DB_NAME = "BassCreativeBriefFiles";
const STORE_NAME = "files";
const DB_VERSION = 1;
const memoryFiles = new Map<string, StoredBriefFile>();

export function cloneDefaultBrief(): BriefData {
  return structuredClone(DEFAULT_BRIEF);
}

export function loadPersistedBrief(): PersistedBriefState | null {
  if (typeof window === "undefined") return null;

  try {
    const raw = window.localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) return null;

    const parsed = JSON.parse(raw) as Partial<PersistedBriefState>;
    if (!parsed.brief) return null;

    return {
      brief: mergeBrief(cloneDefaultBrief(), parsed.brief),
      currentStep: clampStep(parsed.currentStep ?? 1),
      started: Boolean(parsed.started),
    };
  } catch {
    return null;
  }
}

export function savePersistedBrief(state: PersistedBriefState) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(state));
}

export function clearPersistedBrief() {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(LOCAL_STORAGE_KEY);
}

function clampStep(step: number) {
  return Math.min(6, Math.max(1, Number.isFinite(step) ? Math.round(step) : 1));
}

function mergeBrief(base: BriefData, incoming: Partial<BriefData>): BriefData {
  return {
    ...base,
    ...incoming,
    project: { ...base.project, ...incoming.project },
    goal: { ...base.goal, ...incoming.goal },
    product: { ...base.product, ...incoming.product },
    materials: { ...base.materials, ...incoming.materials },
    creative: { ...base.creative, ...incoming.creative },
    production: { ...base.production, ...incoming.production },
  };
}

function openFileDb(): Promise<IDBDatabase | null> {
  if (typeof window === "undefined" || !("indexedDB" in window)) return Promise.resolve(null);

  return new Promise((resolve, reject) => {
    const request = window.indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      if (!request.result.objectStoreNames.contains(STORE_NAME)) {
        request.result.createObjectStore(STORE_NAME, { keyPath: "id" });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function runTransaction<T>(
  mode: IDBTransactionMode,
  action: (store: IDBObjectStore) => IDBRequest<T>,
): Promise<T | null> {
  const db = await openFileDb();
  if (!db) return null;

  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, mode);
    const request = action(transaction.objectStore(STORE_NAME));

    request.onsuccess = () => resolve(request.result ?? null);
    request.onerror = () => reject(request.error);
    transaction.oncomplete = () => db.close();
  });
}

export async function storeBriefFile(file: File, bucket: AttachmentBucket): Promise<BriefFileMeta> {
  if (file.size > MAX_FILE_SIZE_BYTES) {
    throw new Error(`${file.name} is larger than 25 MB.`);
  }

  if (!isAllowedFile(file, bucket)) {
    throw new Error(`${file.name} is not an accepted file type for this upload.`);
  }

  const id = typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2)}`;

  const record: StoredBriefFile = {
    id,
    name: file.name,
    type: file.type || "application/octet-stream",
    size: file.size,
    bucket,
    blob: file,
    createdAt: Date.now(),
  };

  memoryFiles.set(record.id, record);

  try {
    await runTransaction("readwrite", (store) => store.put(record));
  } catch {
    // Keep a session-only copy if IndexedDB is blocked by the browser.
  }

  return {
    id: record.id,
    name: record.name,
    type: record.type,
    size: record.size,
    bucket: record.bucket,
  };
}

export async function getStoredBriefFile(id: string): Promise<StoredBriefFile | null> {
  try {
    const stored = await runTransaction("readonly", (store) => store.get(id));
    return stored ?? memoryFiles.get(id) ?? null;
  } catch {
    return memoryFiles.get(id) ?? null;
  }
}

export async function removeStoredBriefFile(id: string): Promise<void> {
  memoryFiles.delete(id);
  try {
    await runTransaction("readwrite", (store) => store.delete(id));
  } catch {
    // The in-memory copy is already removed.
  }
}

export async function clearStoredBriefFiles(files: BriefFileMeta[]): Promise<void> {
  await Promise.all(files.map((file) => removeStoredBriefFile(file.id)));
}

function isAllowedFile(file: File, bucket: AttachmentBucket) {
  const type = file.type.toLowerCase();
  const extension = file.name.split(".").pop()?.toLowerCase() ?? "";

  const image = type.startsWith("image/");
  const video = type.startsWith("video/");
  const pdf = type === "application/pdf" || extension === "pdf";
  const document = ["doc", "docx", "txt"].includes(extension);

  if (bucket === "brief" || bucket === "script") return image || pdf || document;
  if (bucket === "storyboard") return image || video || pdf;
  return image || video;
}
