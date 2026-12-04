import { modelFileName, type BodyModel } from '@fitness/body3d';
import { Directory, File, Paths } from 'expo-file-system';

/** Where body models live on the phone (adapter over expo-file-system). */
export interface BodyModelFiles {
  /** The saved model's file URI, or null before its first download. */
  localUri(model: BodyModel): string | null;
  /** Downloads the model once and returns its file URI. */
  download(
    model: BodyModel,
    url: string,
    onProgress: (bytesWritten: number) => void,
  ): Promise<string>;
}

const folder = () => new Directory(Paths.document, 'body3d');

export function createDeviceBodyModelFiles(): BodyModelFiles {
  return {
    localUri(model) {
      const file = new File(folder(), modelFileName(model));
      return file.exists && file.size > 0 ? file.uri : null;
    },
    async download(model, url, onProgress) {
      const dir = folder();
      dir.create({ intermediates: true, idempotent: true });
      // Download beside the final name, then move: a cut-off download is never taken for a model.
      const partial = new File(dir, `${modelFileName(model)}.part`);
      if (partial.exists) partial.delete();
      await File.downloadFileAsync(url, partial, {
        idempotent: true,
        onProgress: ({ bytesWritten }) => onProgress(bytesWritten),
      });
      const target = new File(dir, modelFileName(model));
      if (target.exists) target.delete();
      partial.move(target);
      return target.uri;
    },
  };
}
