/**
 * Body models the player can load. A model is downloaded once and kept on the device under
 * `<id>@<version>`; a new version is a new file, so an update also downloads once.
 * The Pro rigged body is another entry here plus its motions; no screen changes.
 */
export interface BodyModel {
  readonly id: string;
  readonly version: number;
  /** Download size, for the "3D body 4.6 MB" note before the first download. */
  readonly bytes: number;
  /** Shown wherever the body appears in credits (licence requirement). */
  readonly credit: string;
}

/** The Heatsy Body Model, converted by scripts/build-heatsy-body.mjs (see models/README.md). */
export const FREE_BODY_MODEL: BodyModel = {
  id: 'free-anatomy',
  version: 2,
  bytes: 4_651_210,
  credit:
    'Body: Heatsy Body Model (DDDEV LTD), adapted from Z-Anatomy and BodyParts3D, CC BY-SA 4.0',
};

/** File name for a model, in the cache and in the `body-models` storage bucket. */
export const modelFileName = (model: BodyModel): string => `${model.id}@${model.version}.json`;
