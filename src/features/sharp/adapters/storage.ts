import { makeBible, TRANSLATIONS } from "./bible";
declare const process: { env: { PUBLIC_URL?: string } };
const open = (name: string, version: number, store: string) =>
  new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open(name, version);
    request.onupgradeneeded = () => {
      if (!request.result.objectStoreNames.contains(store))
        request.result.createObjectStore(store, { keyPath: "id" });
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
async function read(name: string, store: string, id: string): Promise<any> {
  const db = await open(name, 1, store);
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(store, "readonly"),
      request = transaction.objectStore(store).get(id);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
    transaction.oncomplete = () => db.close();
  });
}
async function put(name: string, store: string, value: any): Promise<void> {
  const db = await open(name, 1, store);
  return new Promise((resolve, reject) => {
    const tx = db.transaction(store, "readwrite");
    tx.objectStore(store).put(value);
    tx.oncomplete = () => {
      db.close();
      resolve();
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error);
    };
  });
}
export async function installed(translation: string) {
  const registration = TRANSLATIONS[translation as keyof typeof TRANSLATIONS];
  if (!registration) return false;
  try {
    return !!(await read("SwordDrillBible", "translations", registration.id))
      ?.data;
  } catch {
    return false;
  }
}
export async function loadBible(translation: string, download = false) {
  const registration = TRANSLATIONS[translation as keyof typeof TRANSLATIONS];
  if (!registration)
    throw Error(
      "UNAVAILABLE_TRANSLATION: This edition is not authorized for local SHARP retrieval. Choose KJV, ASV, WEB, or YLT explicitly.",
    );
  let saved: any;
  try {
    saved = await read("SwordDrillBible", "translations", registration.id);
  } catch {}
  if (!saved?.data) {
    if (!download)
      throw Error(
        "NOT_INSTALLED: Install this Bible pack to search it locally and offline.",
      );
    const response = await fetch(
      `${process.env.PUBLIC_URL || ""}/bibles/${registration.id}.json`,
      { credentials: "same-origin" },
    );
    if (!response.ok)
      throw Error(
        "Bible pack download failed. Check the connection or install an available local edition.",
      );
    const data = await response.json();
    makeBible(data, translation);
    saved = {
      id: registration.id,
      name: data.metadata.name,
      abbreviation: translation,
      data,
      downloadedAt: Date.now(),
    };
    await put("SwordDrillBible", "translations", saved);
  }
  return makeBible(saved.data, translation);
}
export async function getIndex(id: string): Promise<string | undefined> {
  try {
    return (await read("SwordDrillSharpPublicIndexes", "indexes", id))
      ?.serialized;
  } catch {
    return undefined;
  }
}
export async function saveIndex(id: string, serialized: string) {
  try {
    await put("SwordDrillSharpPublicIndexes", "indexes", { id, serialized });
    return true;
  } catch {
    return false;
  }
}
