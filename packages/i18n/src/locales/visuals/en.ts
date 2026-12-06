/** Charts, drawn scenes and celebrations added to make the app more visual. */
export const visualsEn = {
  calendar: {
    title: 'Training calendar',
    summary_one: '{{count}} active day in {{weeks}} weeks',
    summary_other: '{{count}} active days in {{weeks}} weeks',
    a11y_one:
      'Training calendar for the last {{weeks}} weeks: {{count}} active day. Darker squares are longer sessions.',
    a11y_other:
      'Training calendar for the last {{weeks}} weeks: {{count}} active days. Darker squares are longer sessions.',
    empty: 'Every workout fills a square here. Your first one starts the pattern.',
  },
} as const;
