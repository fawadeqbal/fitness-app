import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { FREE_BODY_MODEL, modelFileName } from '../models';

interface Mesh {
  readonly g: string;
  readonly vo: number;
  readonly vn: number;
  readonly io: number;
  readonly in: number;
  readonly i32: boolean;
  readonly to: number;
  readonly wo: number;
  readonly ax?: readonly number[];
}
interface Manifest {
  readonly format: number;
  readonly credit: string;
  readonly license: string;
  readonly bones: readonly string[];
  readonly meshes: readonly Mesh[];
  readonly joints: Record<string, readonly number[]>;
  readonly points: Record<string, readonly number[]>;
  readonly bin: string;
}

const file = join(__dirname, '../../models', modelFileName(FREE_BODY_MODEL));
const bytes = readFileSync(file);
const manifest = JSON.parse(bytes.toString('utf8')) as Manifest;
const bin = Buffer.from(manifest.bin, 'base64');

describe('free body model file', () => {
  it('matches the model entry the app downloads and credits', () => {
    expect(bytes.byteLength).toBe(FREE_BODY_MODEL.bytes);
    expect(manifest.format).toBe(2);
    expect(manifest.credit).toBe(FREE_BODY_MODEL.credit);
    expect(manifest.license).toBe('CC-BY-SA-4.0');
  });

  it('has the muscle groups, frame and skeleton the player paints', () => {
    const groups = new Set(manifest.meshes.map((m) => m.g));
    for (const g of [
      'frame',
      'bone',
      'pecs',
      'delts',
      'biceps',
      'triceps',
      'forearms',
      'core',
      'lats',
      'traps',
      'erectors',
      'glutes',
      'quads',
      'hamstrings',
      'calves',
    ]) {
      expect(groups.has(g)).toBe(true);
    }
    for (const k of ['heels', 'seat', 'back', 'front', 'traps', 'horns', 'upperChest']) {
      expect(manifest.points[k]).toHaveLength(3);
    }
  });

  it('keeps every byte range inside the data, with whole skin weights on known bones', () => {
    for (const m of manifest.meshes) {
      expect(m.vo + m.vn * 6).toBeLessThanOrEqual(bin.length);
      expect(m.io + m.in * (m.i32 ? 4 : 2)).toBeLessThanOrEqual(bin.length);
      expect(m.to + m.vn).toBeLessThanOrEqual(bin.length);
      expect(m.wo + m.vn * 8).toBeLessThanOrEqual(bin.length);
      for (let i = 0; i < m.vn; i++) {
        const at = m.wo + i * 8;
        let sum = 0;
        for (let k = 0; k < 4; k++) {
          expect(bin[at + k]).toBeLessThan(manifest.bones.length);
          sum += bin[at + 4 + k] ?? 0;
        }
        expect(sum).toBe(255);
      }
      if (m.g !== 'frame' && m.g !== 'bone') expect(m.ax).toHaveLength(3);
    }
  });
});
