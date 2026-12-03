/** The one place the app reads wall-clock time; domain code receives it as an argument. */
export const now = (): number => Date.now();

export const MS_PER_SEC = 1000;
