import { screen } from '@testing-library/react';

import { createFakeSiteServices, renderWithSite } from '@/test-utils/render';

import { APP_PLAN_LINK, ProReturnScreen } from '../index';

let mockQuery = '';
jest.mock('next/navigation', () => ({ useSearchParams: () => new URLSearchParams(mockQuery) }));

describe('Payment return page', () => {
  it('confirms a payment and opens the app on the plan screen', () => {
    mockQuery = 'result=success&lang=en';
    const services = createFakeSiteServices();
    renderWithSite(<ProReturnScreen locale="en" />, services);
    expect(screen.getByRole('heading', { name: "You're all set" })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Open the app' })).toHaveAttribute(
      'href',
      APP_PLAN_LINK,
    );
    expect(services.navigate).not.toHaveBeenCalled();
  });

  it('says nothing was charged after leaving checkout, in Urdu too', () => {
    mockQuery = 'result=cancelled&lang=ur';
    renderWithSite(<ProReturnScreen locale="ur" />);
    expect(screen.getByRole('heading', { name: 'کوئی ادائیگی نہیں ہوئی' })).toBeInTheDocument();
  });

  it('moves someone who paid in Urdu to the Urdu page, keeping the result', () => {
    mockQuery = 'result=success&lang=ur';
    const services = createFakeSiteServices();
    renderWithSite(<ProReturnScreen locale="en" />, services);
    expect(services.navigate).toHaveBeenCalledWith('/ur/pro/done/?result=success&lang=ur');
  });

  it('falls back to a general message for a link it does not know', () => {
    mockQuery = 'result=refund';
    renderWithSite(<ProReturnScreen locale="en" />);
    expect(screen.getByRole('heading', { name: 'Back to the app' })).toBeInTheDocument();
  });
});
