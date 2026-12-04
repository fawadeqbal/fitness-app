import { FREE_BODY_MODEL, type BodyModel } from '@fitness/body3d';

import type { BodyModelFiles } from '@/lib/body3d/model-files';

export type BodyModelState =
  /** No model source configured (prototype mode): the 2D body is the body. */
  | { readonly kind: 'unavailable' }
  | { readonly kind: 'idle'; readonly bytes: number }
  | { readonly kind: 'downloading'; readonly bytesWritten: number; readonly bytes: number }
  | { readonly kind: 'ready'; readonly uri: string }
  | { readonly kind: 'error'; readonly bytes: number };

/**
 * The shared body model: downloaded once, then read from the phone on every launch. One
 * download at a time, however many screens ask for the body.
 */
export interface BodyModelLoader {
  getState(): BodyModelState;
  subscribe(listener: () => void): () => void;
  /** Starts the download if needed. Safe to call from every screen. */
  ensure(): void;
  readonly model: BodyModel;
}

interface BodyModelLoaderOptions {
  files: BodyModelFiles;
  /** Where the model is published; null in prototype mode. */
  url: string | null;
  model?: BodyModel;
}

export function createBodyModelLoader({
  files,
  url,
  model = FREE_BODY_MODEL,
}: BodyModelLoaderOptions): BodyModelLoader {
  const listeners = new Set<() => void>();
  const saved = url ? files.localUri(model) : null;
  let state: BodyModelState = !url
    ? { kind: 'unavailable' }
    : saved
      ? { kind: 'ready', uri: saved }
      : { kind: 'idle', bytes: model.bytes };
  const set = (next: BodyModelState) => {
    state = next;
    listeners.forEach((listener) => listener());
  };
  return {
    model,
    getState: () => state,
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    ensure() {
      if (!url || (state.kind !== 'idle' && state.kind !== 'error')) return;
      set({ kind: 'downloading', bytesWritten: 0, bytes: model.bytes });
      files
        .download(model, url, (bytesWritten) =>
          set({ kind: 'downloading', bytesWritten, bytes: model.bytes }),
        )
        .then((uri) => set({ kind: 'ready', uri }))
        .catch(() => set({ kind: 'error', bytes: model.bytes }));
    },
  };
}

/** The public storage URL of a model, or an explicit override (EXPO_PUBLIC_BODY_MODEL_URL). */
export function bodyModelUrl(
  supabaseUrl: string | null,
  override: string | undefined,
  fileName: string,
): string | null {
  if (override) return override;
  return supabaseUrl ? `${supabaseUrl}/storage/v1/object/public/body-models/${fileName}` : null;
}
