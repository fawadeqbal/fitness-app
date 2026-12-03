import { appError, isAppError, isRetryable } from '../errors/app-error';
import { fromDisplayWeight, kgToLb, lbToKg, roundToStep, toDisplayWeight } from '../units/weight';

describe('weight units', () => {
  it('converts both ways', () => {
    expect(kgToLb(lbToKg(100))).toBeCloseTo(100);
    expect(toDisplayWeight(12.5, 'kg')).toBe(12.5);
    expect(toDisplayWeight(12.5, 'lb')).toBe(27.5);
    expect(fromDisplayWeight(10, 'kg')).toBe(10);
    expect(fromDisplayWeight(10, 'lb')).toBeCloseTo(4.536, 3);
  });

  it('rejects a non-positive step', () => {
    expect(roundToStep(13, 2.5)).toBe(12.5);
    expect(() => roundToStep(1, 0)).toThrow(RangeError);
  });
});

describe('AppError', () => {
  it('maps codes to message keys and retry rules', () => {
    const error = appError('network', new Error('offline'));
    expect(error).toMatchObject({ code: 'network', messageKey: 'errors.network' });
    expect(isAppError(error)).toBe(true);
    expect(isAppError(new Error('x'))).toBe(false);
    expect(isAppError(null)).toBe(false);
    expect(isRetryable(error)).toBe(true);
    expect(isRetryable(appError('validation', undefined, 'errors.custom'))).toBe(false);
    expect(isRetryable(appError('not_found'))).toBe(false);
    expect(isRetryable(appError('auth'))).toBe(true);
    expect(isRetryable(appError('quota'))).toBe(true);
    expect(appError('auth')).not.toHaveProperty('cause');
  });
});
