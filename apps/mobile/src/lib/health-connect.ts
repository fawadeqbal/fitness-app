import type { HealthMetric, HealthWindows, RawHealthDay } from '@fitness/core';

/**
 * - `available`: Health Connect is installed and can be asked.
 * - `needsUpdate`: installed but too old (the person updates it from the Play Store).
 * - `unavailable`: no Health Connect on this phone (or not Android).
 */
export type HealthAvailability = 'available' | 'needsUpdate' | 'unavailable';

/**
 * Adapter over the phone's health hub (rulebook: every SDK is wrapped in lib/). Read only:
 * the app never writes health data, never syncs it and never logs it.
 */
export interface HealthReader {
  availability(): Promise<HealthAvailability>;
  /** What the person has shared with the app. Asks nothing. */
  grantedMetrics(): Promise<HealthMetric[]>;
  /** Shows the system permission screen. Only after the person taps Connect (consent first). */
  requestAccess(metrics: readonly HealthMetric[]): Promise<HealthMetric[]>;
  /** Reads only the metrics given; the rest come back as null. */
  readDay(windows: HealthWindows, metrics: readonly HealthMetric[]): Promise<RawHealthDay>;
  /** Health Connect's own screen, where the person can change or remove access. */
  openSettings(): void;
}

const NO_DATA: RawHealthDay = { steps: null, sleepSeconds: null, weightKg: null };

/** iOS, web and phones without Health Connect. */
export function createUnavailableHealthReader(): HealthReader {
  return {
    availability: async () => 'unavailable',
    grantedMetrics: async () => [],
    requestAccess: async () => [],
    readDay: async () => NO_DATA,
    openSettings: () => undefined,
  };
}

interface MemoryHealthOptions {
  availability?: HealthAvailability;
  granted?: HealthMetric[];
  /** What the system screen grants when asked (defaults to everything asked for). */
  grantsOnRequest?: HealthMetric[];
  day?: RawHealthDay;
  /** Makes readDay fail, to test the error state. */
  readError?: Error;
}

/** Tests: a phone with Health Connect and the data given. */
export function createMemoryHealthReader(options: MemoryHealthOptions = {}): HealthReader & {
  readonly requests: readonly (readonly HealthMetric[])[];
  readonly settingsOpened: number;
} {
  const state = {
    granted: options.granted ?? [],
    requests: [] as (readonly HealthMetric[])[],
    settingsOpened: 0,
    readError: options.readError,
  };
  return {
    get requests() {
      return state.requests;
    },
    get settingsOpened() {
      return state.settingsOpened;
    },
    availability: async () => options.availability ?? 'available',
    grantedMetrics: async () => [...state.granted],
    async requestAccess(metrics) {
      state.requests.push(metrics);
      const grants = options.grantsOnRequest ?? metrics;
      state.granted = [...new Set([...state.granted, ...grants])];
      return [...state.granted];
    },
    async readDay(_windows, metrics) {
      if (state.readError) {
        const error = state.readError;
        state.readError = undefined;
        throw error;
      }
      const day = options.day ?? NO_DATA;
      return {
        steps: metrics.includes('steps') ? day.steps : null,
        sleepSeconds: metrics.includes('sleep') ? day.sleepSeconds : null,
        weightKg: metrics.includes('weight') ? day.weightKg : null,
      };
    },
    openSettings() {
      state.settingsOpened += 1;
    },
  };
}
