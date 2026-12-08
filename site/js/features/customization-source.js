import { assetUrl } from '../asset-url.js';
import { createCustomization } from "../domain/customization.js";

const MAX_BYTES = 2 * 1024 * 1024;
async function readFile(url, signal) {
  const response = await fetch(assetUrl(url), { signal });
  if (
    !response.ok ||
    Number(response.headers.get("content-length")) > MAX_BYTES
  )
    throw Error("The preset could not be loaded. Please try again.");
  const reader = response.body.getReader(),
    chunks = [];
  let length = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    length += value.byteLength;
    if (length > MAX_BYTES) {
      await reader.cancel();
      throw Error("The preset exceeds the supported size.");
    }
    chunks.push(value);
  }
  const data = new Uint8Array(length);
  let offset = 0;
  for (const chunk of chunks) {
    data.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return data.buffer;
}
export async function loadCustomization(preset, state, signal) {
  signal.throwIfAborted();
  if (state.model) return state.model;
  if (state.loading && !state.loading.signal.aborted) return state.loading.promise;
  const pending = { signal };
  state.loading = pending;
  pending.promise = (async () => {
    const [sourceBytes, metadataBytes] = await Promise.all([
      readFile(preset.downloads.preset.url, signal),
      readFile(preset.sourceUrl, signal),
    ]);
    const digest = await crypto.subtle.digest("SHA-256", sourceBytes);
    const hash = [...new Uint8Array(digest)].map(byte => byte.toString(16).padStart(2, "0")).join("");
    if (hash !== preset.downloads.preset.sha256)
      throw Error("The preset changed while loading. Refresh before customizing.");
    const model = createCustomization(
      JSON.parse(new TextDecoder().decode(sourceBytes)),
      JSON.parse(new TextDecoder().decode(metadataBytes)),
    );
    signal.throwIfAborted();
    if (state.loading !== pending) throw Error("The preset load was replaced.");
    state.model = model;
    state.index ??= 0;
    return model;
  })();
  try { return await pending.promise; }
  finally { if (state.loading === pending) delete state.loading; }
}
