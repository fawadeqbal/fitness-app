// React warnings (missing keys, bad props, failed renders) fail the test instead of scrolling by.
// Act warnings are left out: they come from async state settling after a test's last assertion.
const consoleError = console.error;
beforeEach(() => {
  jest.spyOn(console, 'error').mockImplementation((message, ...rest) => {
    consoleError(message, ...rest);
    if (typeof message === 'string' && message.includes('not wrapped in act')) return;
    throw new Error(`Unexpected console.error: ${String(message).slice(0, 200)}`);
  });
});
