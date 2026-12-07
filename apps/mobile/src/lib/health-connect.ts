import type {
  HealthMetric,
  HealthWindows,
  RawHealthDay,
  RawHealthHistory,
  TimeWindow,
} from '@fitness/core';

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
  /**
   * Readings for the metrics given between local midnight `window.startMs` and `window.endMs`,
   * in each metric's unit (HEALTH_METRIC_SPEC). Daily totals come back as one reading per day;
   * a metric that fails to read is left out rather than failing the rest.
   */
  readHistory(window: TimeWindow, metrics: readonly HealthMetric[]): Promise<RawHealthHistory>;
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
    readHistory: async () => ({}),
    openSettings: () => undefined,
  };
}

interface MemoryHealthOptions {
  availability?: HealthAvailability;
  granted?: HealthMetric[];
  /** What the system screen grants when asked (defaults to everything asked for). */
  grantsOnRequest?: HealthMetric[];
  day?: RawHealthDay;
  history?: RawHealthHistory;
  /** Makes the next readDay or readHistory fail, to test the error state. */
  readError?: Error;
  /** Makes the next requestAccess fail, as when Health Connect does not start. */
  requestError?: Error;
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
    requestError: options.requestError,
  };
  const failOnce = () => {
    if (!state.readError) return;
    const error = state.readError;
    state.readError = undefined;
    throw error;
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
      if (state.requestError) {
        const error = state.requestError;
        state.requestError = undefined;
        throw error;
      }
      const grants = options.grantsOnRequest ?? metrics;
      state.granted = [...new Set([...state.granted, ...grants])];
      return [...state.granted];
    },
    async readDay(_windows, metrics) {
      failOnce();
      const day = options.day ?? NO_DATA;
      return {
        steps: metrics.includes('steps') ? day.steps : null,
        sleepSeconds: metrics.includes('sleep') ? day.sleepSeconds : null,
        weightKg: metrics.includes('weight') ? day.weightKg : null,
      };
    },
    async readHistory(window, metrics) {
      failOnce();
      const history: RawHealthHistory = {};
      for (const metric of metrics) {
        // Like Health Connect, today's daily reading may sit after now: only the start is cut.
        history[metric] = (options.history?.[metric] ?? []).filter(
          (sample) => sample.at >= window.startMs,
        );
      }
      return history;
    },
    openSettings() {
      state.settingsOpened += 1;
    },
  };
}
