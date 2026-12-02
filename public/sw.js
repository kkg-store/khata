const CACHE_VERSION = "kkgs-khata-v2";
const RUNTIME_CACHE = "kkgs-khata-runtime-v2";
const OFFLINE_URL = "/offline";
const OFFLINE_DB_NAME = "kkgs_offline_khata_db";
const OFFLINE_DB_VERSION = 1;
const OFFLINE_STORE_NAME = "pendingMutations";
const SYNC_TAG = "kkgs-offline-sync";

const NO_CACHE_PATH_PREFIXES = ["/app", "/me", "/admin", "/r", "/verify"];

function isCacheableNavigationPath(pathname) {
  return !NO_CACHE_PATH_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
}

function hasPrivateOrNoStoreHeader(response) {
  const cacheControl = (response.headers.get("cache-control") || "").toLowerCase();
  return cacheControl.includes("no-store") || cacheControl.includes("private");
}

function sanitizeNotificationUrl(rawUrl) {
  if (typeof rawUrl !== "string") return "/app";
  const trimmed = rawUrl.trim();
  if (!trimmed.startsWith("/") || trimmed.startsWith("//")) {
    return "/app";
  }
  try {
    const parsed = new URL(trimmed, self.location.origin);
    if (parsed.origin !== self.location.origin) {
      return "/app";
    }
    return `${parsed.pathname}${parsed.search}${parsed.hash}`;
  } catch {
    return "/app";
  }
}

const PRECACHE_ASSETS = [
  OFFLINE_URL,
  "/manifest.webmanifest",
  "/icons/kkgs-logo.svg",
  "/icons/icon-192.png",
  "/icons/icon-512.png",
  "/icons/maskable-512.png",
  "/icons/icon-monochrome.svg",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_VERSION).then((cache) => cache.addAll(PRECACHE_ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  const validCaches = new Set([CACHE_VERSION, RUNTIME_CACHE]);
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys.filter((key) => !validCaches.has(key)).map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener("message", (event) => {
  if (!event.data || typeof event.data !== "object") return;

  if (event.data.type === "SKIP_WAITING") {
    self.skipWaiting();
  }

  if (event.data.type === "TRIGGER_SYNC") {
    event.waitUntil(replayOfflineQueue());
  }

  if (event.data.type === "CLEAR_RUNTIME_CACHE") {
    event.waitUntil(caches.delete(RUNTIME_CACHE));
  }
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith("/api/")) return;

  // Navigation requests: network-first; only cache public non-sensitive HTML
  if (request.mode === "navigate") {
    const cacheableNav = isCacheableNavigationPath(url.pathname);
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response.ok && cacheableNav && !hasPrivateOrNoStoreHeader(response)) {
            const copy = response.clone();
            caches.open(RUNTIME_CACHE).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(async () => {
          if (cacheableNav) {
            const cached = await caches.match(request);
            if (cached) return cached;
          }
          return await caches.match(OFFLINE_URL);
        })
    );
    return;
  }

  // Static app shell assets: cache-first
  if (
    url.pathname.startsWith("/_next/static/") ||
    url.pathname.startsWith("/icons/") ||
    url.pathname.startsWith("/fonts/") ||
    url.pathname.startsWith("/screenshots/") ||
    url.pathname === "/manifest.webmanifest"
  ) {
    event.respondWith(
      caches.match(request).then(
        (cached) =>
          cached ||
          fetch(request).then((response) => {
            if (response.ok) {
              const copy = response.clone();
              caches.open(CACHE_VERSION).then((cache) => cache.put(request, copy));
            }
            return response;
          })
      )
    );
  }
});

self.addEventListener("sync", (event) => {
  if (event.tag === SYNC_TAG) {
    event.waitUntil(replayOfflineQueue());
  }
});

function openOfflineDb() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(OFFLINE_DB_NAME, OFFLINE_DB_VERSION);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
    req.onupgradeneeded = (event) => {
      const db = event.target.result;
      if (!db.objectStoreNames.contains(OFFLINE_STORE_NAME)) {
        const store = db.createObjectStore(OFFLINE_STORE_NAME, { keyPath: "id" });
        store.createIndex("createdAt", "createdAt", { unique: false });
      }
    };
  });
}

function getAllPendingMutations(db) {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(OFFLINE_STORE_NAME, "readonly");
    const store = tx.objectStore(OFFLINE_STORE_NAME);
    const req = store.getAll();
    req.onsuccess = () => resolve(req.result || []);
    req.onerror = () => reject(req.error);
  });
}

function deleteMutation(db, id) {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(OFFLINE_STORE_NAME, "readwrite");
    const store = tx.objectStore(OFFLINE_STORE_NAME);
    const req = store.delete(id);
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error);
  });
}

async function replayOfflineQueue() {
  let db;
  try {
    db = await openOfflineDb();
  } catch {
    return;
  }

  const queue = await getAllPendingMutations(db);
  if (!queue.length) return;

  let synced = 0;
  let failed = 0;

  for (const item of queue) {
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
        if (data && data.success) {
          await deleteMutation(db, item.id);
          synced++;
          continue;
        }
      }
      failed++;
    } catch {
      failed++;
    }
  }

  const clients = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
  for (const client of clients) {
    client.postMessage({
      type: "OFFLINE_SYNC_COMPLETE",
      synced,
      failed,
    });
  }
}

self.addEventListener("push", (event) => {
  if (!event.data) return;
  let data = {
    title: "KKGS Khata",
    body: "New update from Kamran Karyana General Store",
    url: "/app",
  };
  try {
    data = { ...data, ...event.data.json() };
  } catch {
    data.body = event.data.text();
  }
  event.waitUntil(
    self.registration.showNotification(data.title, {
      body: data.body,
      icon: "/icons/icon-192.png",
      badge: "/icons/icon-monochrome.svg",
      data: { url: data.url },
    })
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const targetUrl = sanitizeNotificationUrl(event.notification.data?.url);
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((clients) => {
      for (const client of clients) {
        if (client.url.includes(targetUrl) && "focus" in client) {
          return client.focus();
        }
      }
      return self.clients.openWindow(targetUrl);
    })
  );
});
