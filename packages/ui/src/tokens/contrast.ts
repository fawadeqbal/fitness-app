/** WCAG 2.x contrast ratio between two `#RRGGBB` colours (1 to 21). Used by the token tests. */
const HEX_COLOR = /^#[0-9A-Fa-f]{6}$/;

const channelToLinear = (channel: number): number => {
  const srgb = channel / 255;
  return srgb <= 0.04045 ? srgb / 12.92 : ((srgb + 0.055) / 1.055) ** 2.4;
};

const relativeLuminance = (hex: string): number => {
  if (!HEX_COLOR.test(hex)) {
    throw new Error(`Expected #RRGGBB, got ${hex}`);
  }
  const [r, g, b] = [1, 3, 5].map((start) =>
    channelToLinear(parseInt(hex.slice(start, start + 2), 16)),
  );
  return 0.2126 * (r ?? 0) + 0.7152 * (g ?? 0) + 0.0722 * (b ?? 0);
};

export const contrastRatio = (foreground: string, background: string): number => {
  const [lighter, darker] = [relativeLuminance(foreground), relativeLuminance(background)].sort(
    (a, b) => b - a,
  );
  return ((lighter ?? 0) + 0.05) / ((darker ?? 0) + 0.05);
};
