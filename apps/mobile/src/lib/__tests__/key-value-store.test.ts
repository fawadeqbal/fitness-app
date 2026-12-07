import { createMemoryStore } from '../key-value-store';

describe('memory key-value store', () => {
  it('erases every key on clear (account deletion)', () => {
    const store = createMemoryStore();
    store.set('a', '1');
    store.set('b', '2');
    store.clear();
    expect(store.getString('a')).toBeUndefined();
    expect(store.getString('b')).toBeUndefined();
  });
});
