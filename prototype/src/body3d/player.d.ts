import type { MuscleId } from '../data/muscles';

export type PlayerScene =
  | { kind: 'exercise'; exerciseId: string; primary: MuscleId[]; secondary: MuscleId[]; side?: 'front' | 'back'; playing?: boolean }
  | { kind: 'highlight'; primary: MuscleId[]; secondary: MuscleId[]; side?: 'front' | 'back'; shape?: { heightCm: number; weightKg: number } }
  | { kind: 'select'; selected: MuscleId[]; avoid?: MuscleId[]; onTap?: (id: MuscleId) => void; side?: 'front' | 'back' }
  | { kind: 'heat'; levels: Partial<Record<MuscleId, number>>; side?: 'front' | 'back' };

export interface PlayerStatus {
  state: 'idle' | 'loading' | 'ready' | 'error';
  progress: number;
  bytes: number;
  /** Where the body came from on this load: the network the first time, the device after. */
  source: 'network' | 'device' | null;
}

export const FREE_BODY: { id: string; version: number; url: string; credit: string };
export function hasClip(exerciseId: string): boolean;
export function getStatus(): PlayerStatus;
export function subscribe(fn: (s: PlayerStatus) => void): () => void;
export function load(): Promise<void>;
export function attach(slot: HTMLElement, scene: PlayerScene): void;
export function update(slot: HTMLElement, scene: PlayerScene): void;
export function detach(slot: HTMLElement): void;
