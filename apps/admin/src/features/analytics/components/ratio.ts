/** part / whole, or 0 when there is nobody to divide by. */
export const ratio = (part: number, whole: number): number => (whole > 0 ? part / whole : 0);
