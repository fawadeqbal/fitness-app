// Turns a downloaded body model (JSON manifest with the mesh bytes in base64) into what the
// rig needs. Shared by the browser cache and the app's WebView host.
export function parse(bytes) {
  const manifest = JSON.parse(new TextDecoder().decode(bytes));
  const ok =
    manifest &&
    Array.isArray(manifest.lo) &&
    Array.isArray(manifest.sc) &&
    manifest.joints &&
    Array.isArray(manifest.meshes) &&
    typeof manifest.bin === 'string';
  if (!ok) throw new Error('Body model is not in the expected format');
  const raw = atob(manifest.bin),
    bin = new ArrayBuffer(raw.length),
    u8 = new Uint8Array(bin);
  for (let i = 0; i < raw.length; i++) u8[i] = raw.charCodeAt(i);
  delete manifest.bin;
  return { manifest, bin };
}
