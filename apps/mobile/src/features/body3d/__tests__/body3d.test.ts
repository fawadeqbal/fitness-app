import { FREE_BODY_MODEL } from '@fitness/body3d';

import type { BodyModelFiles } from '@/lib/body3d/model-files';

import { bodyModelUrl, createBodyModelLoader } from '../api/body-model-loader';
import { createPlayerStage } from '../api/player-stage';
import { fallbackMode } from '../components/body-3d';

const files = (saved: string | null, download: BodyModelFiles['download']): BodyModelFiles => ({
  localUri: () => saved,
  download,
});

describe('body model loader', () => {
  it('downloads once, reporting progress, then serves the saved file', async () => {
    const download = jest.fn<
      ReturnType<BodyModelFiles['download']>,
      Parameters<BodyModelFiles['download']>
    >(async (_model, _url, onProgress) => {
      onProgress(1000);
      return 'file:///body3d/free-anatomy@1.json';
    });
    const loader = createBodyModelLoader({ files: files(null, download), url: 'https://x/m.json' });
    const seen: string[] = [];
    loader.subscribe(() => seen.push(loader.getState().kind));
    expect(loader.getState()).toEqual({ kind: 'idle', bytes: FREE_BODY_MODEL.bytes });
    loader.ensure();
    loader.ensure();
    await new Promise(process.nextTick);
    expect(download).toHaveBeenCalledTimes(1);
    expect(seen).toEqual(['downloading', 'downloading', 'ready']);
    expect(loader.getState()).toEqual({ kind: 'ready', uri: 'file:///body3d/free-anatomy@1.json' });
  });

  it('starts ready from the phone, is unavailable without a source, and can retry after an error', async () => {
    expect(
      createBodyModelLoader({ files: files('file:///m', jest.fn()), url: 'u' }).getState(),
    ).toEqual({
      kind: 'ready',
      uri: 'file:///m',
    });
    const offline = createBodyModelLoader({ files: files(null, jest.fn()), url: null });
    offline.ensure();
    expect(offline.getState()).toEqual({ kind: 'unavailable' });
    const download = jest
      .fn()
      .mockRejectedValueOnce(new Error('offline'))
      .mockResolvedValueOnce('file:///m');
    const flaky = createBodyModelLoader({ files: files(null, download), url: 'u' });
    flaky.ensure();
    await new Promise(process.nextTick);
    expect(flaky.getState().kind).toBe('error');
    flaky.ensure();
    await new Promise(process.nextTick);
    expect(flaky.getState().kind).toBe('ready');
  });

  it('finds the model in public storage unless a URL is set', () => {
    expect(bodyModelUrl('https://p.supabase.co', undefined, 'free-anatomy@1.json')).toBe(
      'https://p.supabase.co/storage/v1/object/public/body-models/free-anatomy@1.json',
    );
    expect(bodyModelUrl(null, 'https://cdn/x.json', 'f')).toBe('https://cdn/x.json');
    expect(bodyModelUrl(null, undefined, 'f')).toBeNull();
  });
});

describe('player stage', () => {
  it('gives the one player to the newest body and back when it leaves', () => {
    const stage = createPlayerStage();
    const listener = jest.fn();
    const stop = stage.subscribe(listener);
    stage.claim('list');
    stage.claim('guide');
    expect(stage.getOwner()).toBe('guide');
    stage.release('guide');
    expect(stage.getOwner()).toBe('list');
    stage.release('nobody');
    stage.release('list');
    expect(stage.getOwner()).toBeNull();
    stop();
    expect(listener).toHaveBeenCalledTimes(4);
  });
});

describe('2D stand-in', () => {
  it('shows each scene on the body map', () => {
    expect(fallbackMode({ kind: 'heat', levels: { quads: 3 } })).toEqual({
      kind: 'heat',
      levels: { quads: 3 },
    });
    expect(fallbackMode({ kind: 'select', selected: ['chest'] })).toEqual({
      kind: 'select',
      selected: 'chest',
    });
    expect(fallbackMode({ kind: 'select', selected: ['chest'], avoid: ['lowerBack'] })).toEqual({
      kind: 'mark',
      focus: ['chest'],
      avoid: ['lowerBack'],
    });
    expect(
      fallbackMode({ kind: 'exercise', motionId: null, primary: ['quads'], secondary: ['glutes'] }),
    ).toEqual({ kind: 'highlight', primary: ['quads'], secondary: ['glutes'] });
  });
});
