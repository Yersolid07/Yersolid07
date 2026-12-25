import assert from 'node:assert/strict';
import { test } from 'node:test';
import { cups } from './cards.mjs';
import { streaks } from './data.mjs';
import { words } from './manado.mjs';

const days = (...counts) => counts.map((contributionCount) => ({ contributionCount }));

test('a streak survives today being empty so far, but not a missed day', () => {
  assert.deepEqual(streaks(days(1, 1, 0, 2, 3, 0)), { longest: 2, current: 2 });
  assert.deepEqual(streaks(days(1, 1, 1, 0, 0)), { longest: 3, current: 0 });
  assert.deepEqual(streaks([]), { longest: 0, current: 0 });
});
test('a cup appears only when it is earned, in the right metal', () => {
  const sums = { contributions: 442, commits: 49, repositories: 80, languages: 16, pulls: 0, longest: 6, years: 4, stars: 0 };
  assert.deepEqual(cups({ sums }).map((c) => [c.name, c.kind]), [['Contributions', 'c'], ['Repositories', 'n'], ['Languages', 'n'], ['Longest streak', 'm'], ['Years here', 'c']]);
});
test('weather codes become words', () => {
  assert.equal(words(0), 'Clear sky');
  assert.equal(words(63), 'Rain');
  assert.equal(words(95), 'Thunderstorm');
});
