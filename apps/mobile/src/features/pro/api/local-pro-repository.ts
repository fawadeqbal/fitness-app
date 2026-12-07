import { appError, OPEN_PLAN } from '@fitness/core';

import type { ProRepository } from './pro-repository';

const notForSale = async (): Promise<never> => {
  throw appError('unknown', undefined, 'pro.errors.unavailable');
};

/** Prototype mode (no server): today's app, with nothing locked, nothing for sale and no plans. */
export function createLocalProRepository(): ProRepository {
  return {
    myPlan: async () => OPEN_PLAN,
    offer: notForSale,
    checkoutUrl: notForSale,
    manageUrl: notForSale,
    cancelForDeletion: async () => 'cancelled',
  };
}
