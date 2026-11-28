/**
 * KKGS Offline-First IndexedDB Layer.
 * Provides resilient local storage for offline mutations, party rosters, and cached records.
 */

const DB_NAME = "kkgs_offline_khata_db";
const DB_VERSION = 1;

export interface OfflineMutation {
  id: string;
  clientMutationId: string;
  mutationType: string;
  payload: Record<string, unknown>;
  createdAt: string;
  attempts: number;
}

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === "undefined" || !("indexedDB" in window)) {
      return reject(new Error("IndexedDB is not available in this environment"));
    }

    const request = window.indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;

      if (!db.objectStoreNames.contains("pendingMutations")) {
        const store = db.createObjectStore("pendingMutations", { keyPath: "id" });
        store.createIndex("createdAt", "createdAt", { unique: false });
      }

      if (!db.objectStoreNames.contains("cachedParties")) {
        db.createObjectStore("cachedParties", { keyPath: "id" });
      }

      if (!db.objectStoreNames.contains("metadata")) {
        db.createObjectStore("metadata", { keyPath: "key" });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function enqueueOfflineMutation(
  mutationType: string,
  payload: Record<string, unknown>
): Promise<string> {
  const db = await openDb();
  const id = `mut-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const mutation: OfflineMutation = {
    id,
    clientMutationId: (payload.clientMutationId as string) || id,
    mutationType,
    payload,
    createdAt: new Date().toISOString(),
    attempts: 0,
  };

  return new Promise((resolve, reject) => {
    const tx = db.transaction("pendingMutations", "readwrite");
    const store = tx.objectStore("pendingMutations");
    const req = store.add(mutation);
    req.onsuccess = () => resolve(id);
    req.onerror = () => reject(req.error);
  });
}

export async function getPendingOfflineMutations(): Promise<OfflineMutation[]> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction("pendingMutations", "readonly");
    const store = tx.objectStore("pendingMutations");
    const req = store.getAll();
    req.onsuccess = () => resolve(req.result || []);
    req.onerror = () => reject(req.error);
  });
}

export async function removePendingOfflineMutation(id: string): Promise<void> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction("pendingMutations", "readwrite");
    const store = tx.objectStore("pendingMutations");
    const req = store.delete(id);
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error);
  });
}

export async function cachePartiesOffline(parties: Array<Record<string, unknown>>): Promise<void> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction("cachedParties", "readwrite");
    const store = tx.objectStore("cachedParties");
    store.clear();
    parties.forEach((p) => store.put(p));
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function getCachedPartiesOffline(): Promise<Array<Record<string, unknown>>> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction("cachedParties", "readonly");
    const store = tx.objectStore("cachedParties");
    const req = store.getAll();
    req.onsuccess = () => resolve(req.result || []);
    req.onerror = () => reject(req.error);
  });
}
