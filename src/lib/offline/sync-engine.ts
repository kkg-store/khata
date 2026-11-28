"use client";

import {
  getPendingOfflineMutations,
  removePendingOfflineMutation,
  OfflineMutation,
} from "./db";

export interface SyncStatus {
  isOnline: boolean;
  isSyncing: boolean;
  pendingCount: number;
  lastSyncedAt: Date | null;
}

type SyncListener = (status: SyncStatus) => void;
const listeners = new Set<SyncListener>();

const currentStatus: SyncStatus = {
  isOnline: typeof navigator !== "undefined" ? navigator.onLine : true,
  isSyncing: false,
  pendingCount: 0,
  lastSyncedAt: null,
};

function notifyListeners() {
  listeners.forEach((fn) => fn({ ...currentStatus }));
}

export function subscribeSyncStatus(listener: SyncListener): () => void {
  listeners.add(listener);
  listener({ ...currentStatus });
  return () => {
    listeners.delete(listener);
  };
}

export async function refreshPendingCount(): Promise<number> {
  if (typeof window === "undefined") return 0;
  try {
    const list = await getPendingOfflineMutations();
    currentStatus.pendingCount = list.length;
    notifyListeners();
    return list.length;
  } catch {
    return 0;
  }
}

export async function processOfflineSyncQueue(): Promise<{ synced: number; failed: number }> {
  if (typeof window === "undefined" || !navigator.onLine) {
    return { synced: 0, failed: 0 };
  }

  currentStatus.isSyncing = true;
  notifyListeners();

  let synced = 0;
  let failed = 0;

  try {
    const queue = await getPendingOfflineMutations();
    currentStatus.pendingCount = queue.length;
    notifyListeners();

    for (const item of queue) {
      try {
        const success = await executeMutationReplay(item);
        if (success) {
          await removePendingOfflineMutation(item.id);
          synced++;
        } else {
          failed++;
        }
      } catch (err) {
        console.error("Replay mutation failed for item:", item.id, err);
        failed++;
      }
    }

    currentStatus.lastSyncedAt = new Date();
  } finally {
    currentStatus.isSyncing = false;
    await refreshPendingCount();
    notifyListeners();
  }

  return { synced, failed };
}

async function executeMutationReplay(item: OfflineMutation): Promise<boolean> {
  // Post payload to generic sync replay API endpoint or invoke appropriate server action
  try {
    const res = await fetch("/api/offline/sync", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        mutationType: item.mutationType,
        clientMutationId: item.clientMutationId,
        payload: item.payload,
      }),
    });

    if (res.ok) {
      const data = await res.json();
      return !!data.success;
    }
    return false;
  } catch {
    return false;
  }
}

// Global initialization
if (typeof window !== "undefined") {
  window.addEventListener("online", () => {
    currentStatus.isOnline = true;
    notifyListeners();
    processOfflineSyncQueue();
  });

  window.addEventListener("offline", () => {
    currentStatus.isOnline = false;
    notifyListeners();
  });

  // Initial check
  setTimeout(() => {
    refreshPendingCount();
  }, 1000);
}
