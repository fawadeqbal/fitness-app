/** Exact definition of the international avoirdupois pound. */
export const KG_PER_LB = 0.45359237;

export type WeightUnit = 'kg' | 'lb';

/** Smallest plate jump shown to the user, per unit (2.5 kg / 5 lb pairs on a bar). */
export const WEIGHT_STEP: Readonly<Record<WeightUnit, number>> = { kg: 2.5, lb: 5 };

export const kgToLb = (weightKg: number): number => weightKg / KG_PER_LB;
export const lbToKg = (weightLb: number): number => weightLb * KG_PER_LB;

/** Rounds to the nearest multiple of `step` (0.5 kg, 1 lb...). */
export const roundToStep = (value: number, step: number): number => {
  if (step <= 0) throw new RangeError('step must be positive');
  return Math.round(value / step) * step;
};

/**
 * Weight as the user sees it. Storage is always kg (rulebook); this converts at display time.
 * Rounded to 0.5 so 12.5 kg stays 12.5, and 27.557 lb becomes 27.5.
 */
export const toDisplayWeight = (weightKg: number, unit: WeightUnit): number => {
  const value = unit === 'kg' ? weightKg : kgToLb(weightKg);
  return roundToStep(value, DISPLAY_ROUNDING);
};

/** Converts a value the user entered back to kg for storage. */
export const fromDisplayWeight = (value: number, unit: WeightUnit): number =>
  unit === 'kg' ? value : lbToKg(value);

const DISPLAY_ROUNDING = 0.5;
