import type { FormMistakeId } from '@fitness/body3d';
import { useState } from 'react';

interface Clip {
  readonly motionId: string | null;
  readonly mistakes: readonly FormMistakeId[];
}

interface Choice {
  readonly motionId: string | null;
  readonly id: FormMistakeId | null;
}

/**
 * Good form or one common mistake, for the move on screen. The page reports each move's
 * mistakes; a choice belongs to the move it was made for, so it never carries to another.
 */
export function useFormChoice(motionId: string | null) {
  const [clip, setClip] = useState<Clip>({ motionId: null, mistakes: [] });
  const [chosen, setChosen] = useState<Choice>({ motionId: null, id: null });
  const mistakes = clip.motionId === motionId ? clip.mistakes : [];
  const mistake =
    chosen.motionId === motionId && chosen.id && mistakes.includes(chosen.id) ? chosen.id : null;
  return {
    mistakes,
    mistake,
    onClip: (next: { mistakes: readonly FormMistakeId[] }) =>
      setClip({ motionId, mistakes: next.mistakes }),
    choose: (id: FormMistakeId | null) => setChosen({ motionId, id }),
  };
}
