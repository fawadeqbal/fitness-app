/**
 * Body models the player can load. A model is downloaded once and kept on the device under
 * `<id>@<version>`; a new version is a new file, so an update also downloads once.
 * The Pro rigged body is another entry here plus its motions; no screen changes.
 */
export interface BodyModel {
  readonly id: string;
  readonly version: number;
  /** Download size, for the "3D body 9.1 MB" note before the first download. */
  readonly bytes: number;
  /** Shown wherever the body appears in credits (licence requirement). */
  readonly credit: string;
}

export const FREE_BODY_MODEL: BodyModel = {
  id: 'free-anatomy',
  version: 1,
  bytes: 9_081_789,
  credit: 'Body: BodyParts3D / Z-Anatomy, CC BY-SA 4.0',
};

/** File name for a model, in the cache and in the `body-models` storage bucket. */
export const modelFileName = (model: BodyModel): string => `${model.id}@${model.version}.json`;
