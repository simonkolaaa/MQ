/**
 * Cache persistente basata su IndexedDB con policy LRU (max 100 chiavi) e TTL (7 giorni),
 * con fallback sicuro in memoria per ambienti senza IndexedDB (es. unit test Node/Vitest).
 * Evita la saturazione dei 5 MB di localStorage (QuotaExceededError).
 */

const DB_NAME = 'memorable_quotes_cache_db';
const STORE_NAME = 'api_responses';
const DB_VERSION = 1;

export const API_CACHE_MAX_ENTRIES = 100;
export const API_CACHE_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 giorni

interface CacheRecord<T = unknown> {
  key: string;
  value: T;
  createdAt: number;
  lastAccessedAt: number;
}

const memoryFallback = new Map<string, CacheRecord>();
let dbPromise: Promise<IDBDatabase | null> | null = null;

function isIndexedDbAvailable(): boolean {
  return typeof indexedDB !== 'undefined';
}

function openDb(): Promise<IDBDatabase | null> {
  if (!isIndexedDbAvailable()) return Promise.resolve(null);
  if (dbPromise) return dbPromise;

  dbPromise = new Promise<IDBDatabase | null>((resolve) => {
    try {
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME, { keyPath: 'key' });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });

  return dbPromise;
}

function evictMemoryIfNeeded(): void {
  const now = Date.now();
  for (const [k, rec] of memoryFallback.entries()) {
    if (now - rec.createdAt > API_CACHE_TTL_MS) {
      memoryFallback.delete(k);
    }
  }
  while (memoryFallback.size > API_CACHE_MAX_ENTRIES) {
    let oldestKey: string | null = null;
    let oldestTime = Infinity;
    for (const [k, rec] of memoryFallback.entries()) {
      if (rec.lastAccessedAt < oldestTime) {
        oldestTime = rec.lastAccessedAt;
        oldestKey = k;
      }
    }
    if (!oldestKey) break;
    memoryFallback.delete(oldestKey);
  }
}

export async function getCachedApiValue<T>(key: string): Promise<T | null> {
  const now = Date.now();

  const mem = memoryFallback.get(key);
  if (mem) {
    if (now - mem.createdAt > API_CACHE_TTL_MS) {
      memoryFallback.delete(key);
    } else {
      mem.lastAccessedAt = now;
      return mem.value as T;
    }
  }

  const db = await openDb();
  if (!db) return null;

  return new Promise<T | null>((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(key);
      req.onsuccess = () => {
        const rec = req.result as CacheRecord<T> | undefined;
        if (!rec) {
          resolve(null);
          return;
        }
        if (now - rec.createdAt > API_CACHE_TTL_MS) {
          store.delete(key);
          resolve(null);
          return;
        }
        rec.lastAccessedAt = now;
        store.put(rec);
        memoryFallback.set(key, rec);
        evictMemoryIfNeeded();
        resolve(rec.value);
      };
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export async function setCachedApiValue<T>(
  key: string,
  value: T
): Promise<void> {
  const now = Date.now();
  const record: CacheRecord<T> = {
    key,
    value,
    createdAt: now,
    lastAccessedAt: now,
  };

  memoryFallback.set(key, record);
  evictMemoryIfNeeded();

  const db = await openDb();
  if (!db) return;

  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      store.put(record);

      // Applica TTL + LRU max 100 chiavi in modo asincrono sulla stessa transazione
      const getAllReq = store.getAll();
      getAllReq.onsuccess = () => {
        const all = (getAllReq.result as CacheRecord[]) || [];
        const valid: CacheRecord[] = [];
        for (const item of all) {
          if (now - item.createdAt > API_CACHE_TTL_MS) {
            store.delete(item.key);
          } else {
            valid.push(item);
          }
        }
        if (valid.length > API_CACHE_MAX_ENTRIES) {
          valid.sort((a, b) => a.lastAccessedAt - b.lastAccessedAt);
          const toEvict = valid.slice(0, valid.length - API_CACHE_MAX_ENTRIES);
          for (const old of toEvict) {
            store.delete(old.key);
            memoryFallback.delete(old.key);
          }
        }
      };

      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

/**
 * Svuota completamente la cache API in IndexedDB, in memoria e rimuove eventuali
 * chiavi legacy mq_api_cache_* da localStorage.
 */
export async function clearApiCache(): Promise<void> {
  memoryFallback.clear();

  try {
    if (typeof localStorage !== 'undefined') {
      const legacyKeys: string[] = [];
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k && k.startsWith('mq_api_cache_')) {
          legacyKeys.push(k);
        }
      }
      legacyKeys.forEach((k) => localStorage.removeItem(k));
    }
  } catch {
    // ignore
  }

  const db = await openDb();
  if (!db) return;

  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).clear();
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

export async function getApiCacheEntryCount(): Promise<number> {
  const db = await openDb();
  if (!db) return memoryFallback.size;

  return new Promise<number>((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).count();
      req.onsuccess = () => resolve(req.result || 0);
      req.onerror = () => resolve(memoryFallback.size);
    } catch {
      resolve(memoryFallback.size);
    }
  });
}
