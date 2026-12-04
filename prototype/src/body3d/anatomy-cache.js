// Download-once cache for the shared 3D body. The first load streams the model and keeps the
// bytes in IndexedDB under the model's id and version; later loads (and later visits) read it
// from the device. A new version is a new key, so updates download once too.
const DB = 'pulse-body3d', STORE = 'assets', EXPECTED_BYTES = 9.2e6;

function openDb() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}
async function idb(mode, fn) {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, mode), req = fn(tx.objectStore(STORE));
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}
const readCached = key => idb('readonly', s => s.get(key)).catch(() => undefined);
const writeCached = (key, bytes) => idb('readwrite', s => s.put(bytes, key)).catch(() => undefined);
/** Removes every cached body (used by the "clear" button in the prototype). */
export const clearCachedBodies = () => idb('readwrite', s => s.clear()).catch(() => undefined);

async function download(url, onProgress) {
  const res = await fetch(url);
  if (!res.ok || !res.body) throw new Error(`Body model request failed (${res.status})`);
  const total = Number(res.headers.get('content-length')) || EXPECTED_BYTES;
  const reader = res.body.getReader(), parts = [];
  let got = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    parts.push(value); got += value.length;
    onProgress(Math.min(got / total, 1), got);
  }
  const bytes = new Uint8Array(got);
  let o = 0;
  for (const p of parts) { bytes.set(p, o); o += p.length; }
  return bytes;
}

function parse(bytes) {
  const manifest = JSON.parse(new TextDecoder().decode(bytes));
  const ok = manifest && Array.isArray(manifest.lo) && Array.isArray(manifest.sc) && manifest.joints && Array.isArray(manifest.meshes) && typeof manifest.bin === 'string';
  if (!ok) throw new Error('Body model is not in the expected format');
  const raw = atob(manifest.bin), bin = new ArrayBuffer(raw.length), u8 = new Uint8Array(bin);
  for (let i = 0; i < raw.length; i++) u8[i] = raw.charCodeAt(i);
  delete manifest.bin;
  return { manifest, bin };
}

/** The body for `model` ({ id, version, url }), from the device when it has it. */
export async function loadBody(model, onProgress) {
  const key = `${model.id}@${model.version}`;
  const cached = await readCached(key);
  if (cached) return { ...parse(new Uint8Array(cached)), source: 'device', bytes: cached.byteLength };
  const bytes = await download(model.url, onProgress);
  await writeCached(key, bytes.buffer);
  return { ...parse(bytes), source: 'network', bytes: bytes.byteLength };
}
