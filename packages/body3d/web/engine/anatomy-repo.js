// Data access for the anatomy model: fetches the packed meshes with progress and
// validates the manifest shape before anything else touches it.

const EXPECTED_BYTES = 4.7e6;

function assertManifest(m) {
  const ok = m && Array.isArray(m.lo) && Array.isArray(m.sc) && m.joints && Array.isArray(m.meshes) && typeof m.bin === 'string';
  if (!ok) throw new Error('Anatomy data is not in the expected format');
  return m;
}

/** Loads anatomy.json, reporting progress 0..1. Returns { manifest, bin: ArrayBuffer }. */
export async function loadAnatomy(url, onProgress) {
  const res = await fetch(url);
  if (!res.ok || !res.body) throw new Error(`Anatomy request failed (${res.status})`);
  const total = Number(res.headers.get('content-length')) || EXPECTED_BYTES;
  const reader = res.body.getReader();
  const parts = [];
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
  const manifest = assertManifest(JSON.parse(new TextDecoder().decode(bytes)));
  const raw = atob(manifest.bin);
  const bin = new ArrayBuffer(raw.length);
  const u8 = new Uint8Array(bin);
  for (let i = 0; i < raw.length; i++) u8[i] = raw.charCodeAt(i);
  delete manifest.bin;
  return { manifest, bin };
}
