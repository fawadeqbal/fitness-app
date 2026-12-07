import { createUnavailableHealthReader, type HealthReader } from './health-connect';

/** Health Connect is Android only; health-connect-device.android.ts is the real reader. */
export function createDeviceHealthReader(): HealthReader {
  return createUnavailableHealthReader();
}
