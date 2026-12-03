/** Anything with an offline queue: the workout log and every offline collection. */
export interface SyncTarget {
  pendingCount(): number;
  sync(now: number): Promise<void>;
  /** Downloads rows this device has not seen (new phone). Optional. */
  pull?(): Promise<void>;
}
