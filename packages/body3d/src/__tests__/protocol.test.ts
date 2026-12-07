import { BODY_MOTION_IDS } from '@fitness/core';
import { execFileSync } from 'node:child_process';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import { FREE_BODY_MODEL, modelFileName } from '../models';
import { commandScript, parsePlayerEvent } from '../protocol';

/** The movement library's keys, read by loading the player's own ES module. */
const libraryIds = (): string[] =>
  JSON.parse(
    execFileSync(
      process.execPath,
      [
        '--no-warnings',
        '--input-type=module',
        '-e',
        "import { LIBRARY } from './index.js'; console.log(JSON.stringify(Object.keys(LIBRARY)));",
      ],
      { cwd: join(__dirname, '../../web/engine/library'), encoding: 'utf8' },
    ),
  ) as string[];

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
    expect(parsePlayerEvent('{"type":"progress","t":0.5,"playing":true,"speed":1}')).toEqual({
      type: 'progress',
      t: 0.5,
      isPlaying: true,
      speed: 1,
    });
    expect(parsePlayerEvent('{"type":"clip","hasAngles":true}')).toEqual({
      type: 'clip',
      hasAngles: true,
      mistakes: [],
    });
    expect(
      parsePlayerEvent('{"type":"clip","hasAngles":false,"mistakes":["sag","moonwalk",3,"pike"]}'),
    ).toEqual({ type: 'clip', hasAngles: false, mistakes: ['sag', 'pike'] });
  });

  it('ignores anything else', () => {
    expect(parsePlayerEvent('not json')).toBeNull();
    expect(parsePlayerEvent('null')).toBeNull();
    expect(parsePlayerEvent('{"type":"status","state":"dancing"}')).toBeNull();
    expect(parsePlayerEvent('{"type":"pick","muscle":"tail"}')).toBeNull();
    expect(parsePlayerEvent('{"type":"other"}')).toBeNull();
    expect(parsePlayerEvent('{"type":"progress","t":2,"playing":true,"speed":1}')).toBeNull();
    expect(parsePlayerEvent('{"type":"progress","t":0.2,"playing":"yes","speed":1}')).toBeNull();
    expect(parsePlayerEvent('{"type":"clip","hasAngles":"yes"}')).toBeNull();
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
    const guided = [...block.matchAll(/'([a-z0-9-]+)': \[/g)].map((m) => m[1]);
    expect([...guided, ...libraryIds()].sort()).toEqual([...BODY_MOTION_IDS].sort());
  });

  it('has a motion for every exercise in the library', () => {
    // Every migration that seeds exercises, so moves added after the first library play too.
    const dir = join(__dirname, '../../../../supabase/migrations');
    const sql = readdirSync(dir)
      .filter((file) => file.endsWith('.sql'))
      .map((file) => readFileSync(join(dir, file), 'utf8'))
      .join('\n');
    const rows = [
      ...sql.matchAll(/^ {2}\('([a-z0-9-]+)',.*, (null|'[a-z0-9-]+'), (?:true|false)\)/gm),
    ];
    expect(rows.length).toBeGreaterThan(140);
    const playable = new Set<string>(BODY_MOTION_IDS);
    const missing = rows
      .map(([, id, motion]) => (motion === 'null' ? id : motion?.slice(1, -1)))
      .filter((id) => !playable.has(id ?? ''));
    expect(missing).toEqual([]);
  });
});
