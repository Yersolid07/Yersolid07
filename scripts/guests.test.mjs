import assert from 'node:assert/strict';
import { test } from 'node:test';
import { gather, read } from './guests.mjs';

const issue = (login, title, more = {}) => ({ title, user: { login }, ...more });

test('a drop is a known colour from a real user name', () => {
  assert.deepEqual(read(issue('some-one', 'drop:neon')), { name: 'some-one', kind: 'neon' });
  assert.deepEqual(read(issue('some-one', ' drop:cream ')), { name: 'some-one', kind: 'cream' });
});
test('anything else is left alone', () => {
  for (const bad of [issue('a', 'drop:gold'), issue('a', 'drop:neon; rm -rf'), issue('a', 'drop:constructor'), issue('a', 'Hello'), issue('a"><script>', 'drop:neon'), issue('a', undefined), { title: 'drop:neon', user: null }, issue('a', 'drop:neon', { pull_request: {} })]) assert.equal(read(bad), null);
});
test('a second visit moves the drop to the end', () => {
  const guests = gather([issue('a', 'drop:neon'), issue('b', 'drop:silver'), issue('c', 'nothing'), issue('a', 'drop:cream')]);
  assert.deepEqual(guests, [{ name: 'b', kind: 'silver' }, { name: 'a', kind: 'cream' }]);
});
