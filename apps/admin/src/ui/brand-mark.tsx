import { BRAND_MARK_GRID, BRAND_MARK_PATH } from '@fitness/ui/src/brand/brand-mark-path';

/** The Disc logo mark, in the current text colour. Decorative: the brand name sits beside it. */
export function BrandMark() {
  return (
    <svg
      viewBox={`0 0 ${BRAND_MARK_GRID} ${BRAND_MARK_GRID}`}
      fill="currentColor"
      aria-hidden
      focusable="false"
      style={{ width: '100%', height: '100%' }}
    >
      <path d={BRAND_MARK_PATH} />
    </svg>
  );
}
