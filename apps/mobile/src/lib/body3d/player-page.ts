import { Asset } from 'expo-asset';

/** The self-contained player page from packages/body3d, shipped inside the app (no network). */
// eslint-disable-next-line @typescript-eslint/no-require-imports -- Metro asset module
const PLAYER_PAGE: number = require('@fitness/body3d/dist/body-player.html');

let pageUri: Promise<string> | null = null;

/** The page's local file URI, copied out of the bundle once per launch. */
export function loadPlayerPageUri(): Promise<string> {
  pageUri ??= Asset.fromModule(PLAYER_PAGE)
    .downloadAsync()
    .then((asset) => asset.localUri ?? asset.uri)
    .catch((error: unknown) => {
      pageUri = null;
      throw error;
    });
  return pageUri;
}
