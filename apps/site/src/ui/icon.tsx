/** Line icons for the site (24 grid, drawn with currentColor). Decorative: always aria-hidden. */
const PATHS = {
  download: 'M12 4v11M7 10.5l5 5 5-5M5 20h14',
  check: 'M5 12.5l4.5 4.5L19 7',
  sun: 'M12 8a4 4 0 1 0 0 8a4 4 0 1 0 0-8M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4',
  moon: 'M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z',
  menu: 'M4 7h16M4 12h16M4 17h16',
  close: 'M6 6l12 12M18 6L6 18',
  mail: 'M6 5h12a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V8a3 3 0 0 1 3-3zM3 7l9 6 9-6',
  rings: 'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18M12 7a5 5 0 1 0 0 10a5 5 0 1 0 0-10',
  body: 'M12 2.5a2 2 0 1 0 0 4a2 2 0 1 0 0-4M12 7v7M7 9.5h10M9.5 21l2.5-7 2.5 7',
  timer: 'M12 5a8 8 0 1 0 0 16a8 8 0 1 0 0-16M12 9v4l2.5 2.5M9 2h6',
  calendar:
    'M6 5h12a3 3 0 0 1 3 3v10a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V8a3 3 0 0 1 3-3zM3 10h18M8 3v4M16 3v4',
  plus: 'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18M12 8v8M8 12h8',
  chart: 'M3 21h18M6 17v-5M11 17V7M16 17V9M20 17v-3',
  chat: 'M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.5A8 8 0 1 1 21 12z',
  arrowStart: 'M15 6l-6 6 6 6',
} as const;

export type IconName = keyof typeof PATHS;

const FILLED = {
  play: 'M8 5v14l11-7z',
  pause: 'M6 5h4v14H6zM14 5h4v14h-4z',
} as const;

export type FilledIconName = keyof typeof FILLED;

const SIZE = { md: 20, lg: 24 } as const;

export function Icon({ name, size = 'md' }: { name: IconName; size?: keyof typeof SIZE }) {
  return (
    <svg
      width={SIZE[size]}
      height={SIZE[size]}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d={PATHS[name]} />
    </svg>
  );
}

export function FilledIcon({ name }: { name: FilledIconName }) {
  return (
    <svg width={SIZE.lg} height={SIZE.lg} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d={FILLED[name]} fill="currentColor" />
    </svg>
  );
}
