import test from 'node:test';
import assert from 'node:assert/strict';
import { CARDS } from '../src/data.js';
import { getToday, doorState, unlockedCount } from '../src/logic.js';

test('CARDS has 31 unique days in order', () => {
  assert.equal(CARDS.length, 31);
  assert.deepEqual(CARDS.map((c) => c.day), Array.from({ length: 31 }, (_, i) => i + 1));
  for (const c of CARDS) for (const k of ['title', 'icon', 'message', 'question']) assert.ok(c[k] && c[k].length > 0, `${c.day}.${k}`);
});

test('PRD content is verbatim for sampled days', () => {
  assert.equal(CARDS[1].title, 'Buckle Up, Every Trip');
  assert.equal(CARDS[1].question, 'Is every passenger buckled before you move?');
  assert.equal(CARDS[18].title, 'Learn, Don’t Blame');
  assert.equal(CARDS[24].icon, '🎁');
  assert.equal(CARDS[30].title, 'Ring in the New Year Safely');
  assert.equal(CARDS[25].icon, '♻️');
  assert.equal(CARDS[15].message, 'During an earthquake: drop to your hands and knees, cover your head and neck, and hold on until shaking stops.');
});

test('getToday uses Pacific time', () => {
  assert.deepEqual(getToday(new Date('2026-12-02T07:59:00Z')), { month: 12, day: 1 });
  assert.deepEqual(getToday(new Date('2026-12-02T08:01:00Z')), { month: 12, day: 2 });
});

test('getToday honors ?date= and ignores bad values', () => {
  const now = new Date('2026-12-02T20:00:00Z');
  assert.deepEqual(getToday(now, '?date=2026-12-18'), { month: 12, day: 18 });
  assert.deepEqual(getToday(now, '?date=2026-13-40'), { month: 12, day: 2 });
  assert.deepEqual(getToday(now, '?date=abc'), { month: 12, day: 2 });
  assert.deepEqual(getToday(now, ''), { month: 12, day: 2 });
});

test('doorState on Dec 2', () => {
  const t = { month: 12, day: 2 };
  assert.equal(doorState(1, t, false), 'opened');
  assert.equal(doorState(2, t, false), 'available');
  assert.equal(doorState(2, t, true), 'opened');
  assert.equal(doorState(3, t, false), 'locked');
  assert.equal(unlockedCount(t), 2);
});

test('before December everything is locked', () => {
  const t = { month: 11, day: 20 };
  for (let d = 1; d <= 31; d++) assert.equal(doorState(d, t, false), 'locked');
  assert.equal(unlockedCount(t), 0);
});

test('every day of December counts', () => {
  assert.equal(unlockedCount({ month: 12, day: 25 }), 25);
  assert.equal(doorState(26, { month: 12, day: 25 }, false), 'locked');
  assert.equal(unlockedCount({ month: 12, day: 31 }), 31);
  assert.equal(doorState(31, { month: 12, day: 31 }, false), 'available');
  for (let d = 1; d <= 30; d++) assert.equal(doorState(d, { month: 12, day: 31 }, false), 'opened');
});
