/** The only place that reads the time; domain code receives it as an argument. */
export const now = (): number => Date.now();
