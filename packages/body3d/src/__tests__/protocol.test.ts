import { BODY_MOTION_IDS } from '@fitness/core';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { FREE_BODY_MODEL, modelFileName } from '../models';
import { commandScript, parsePlayerEvent } from '../protocol';

describe('player protocol', () => {
  it('reads the events the page sends', () => {
    expect(parsePlayerEvent('{"type":"page-ready"}')).toEqual({ type: 'page-ready' });
    expect(parsePlayerEvent('{"type":"status","state":"ready"}')).toEqual({
      type: 'status',
      state: 'ready',
    });
    expect(parsePlayerEvent('{"type":"pick","muscle":"glutes"}')).toEqual({
      type: 'pick',
      muscle: 'glutes',
    });
  });

  it('ignores anything else', () => {
    expect(parsePlayerEvent('not json')).toBeNull();
    expect(parsePlayerEvent('null')).toBeNull();
    expect(parsePlayerEvent('{"type":"status","state":"dancing"}')).toBeNull();
    expect(parsePlayerEvent('{"type":"pick","muscle":"tail"}')).toBeNull();
    expect(parsePlayerEvent('{"type":"other"}')).toBeNull();
  });

  it('wraps a command as a script that passes it as one escaped string', () => {
    const script = commandScript({ type: 'visible', visible: false });
    expect(script).toBe(
      'window.body3d && window.body3d.receive("{\\"type\\":\\"visible\\",\\"visible\\":false}"); true;',
    );
  });

  it('names cached model files by id and version', () => {
    expect(modelFileName(FREE_BODY_MODEL)).toBe('free-anatomy@1.json');
  });

  it('plays every motion the library can name, and no others', () => {
    const player = readFileSync(join(__dirname, '../../web/player.js'), 'utf8');
    const block = player.slice(
      player.indexOf('export const MOTIONS'),
      player.indexOf('};', player.indexOf('export const MOTIONS')),
    );
    const keys = [...block.matchAll(/'([a-z0-9-]+)': \[/g)].map((m) => m[1]);
    expect(keys.sort()).toEqual([...BODY_MOTION_IDS].sort());
  });
});
