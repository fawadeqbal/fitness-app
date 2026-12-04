export interface LoadedBody {
  manifest: unknown;
  bin: ArrayBuffer;
  source: 'device' | 'network';
  bytes: number;
}
export function loadBody(
  model: { id: string; version: number; url: string },
  onProgress: (progress: number, bytes: number) => void,
): Promise<LoadedBody>;
export function clearCachedBodies(): Promise<void>;
