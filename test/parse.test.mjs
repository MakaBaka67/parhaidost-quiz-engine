import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { parse, stats } from '../src/parse.mjs';

const sample = readFileSync(new URL('../examples/basic-computing.txt', import.meta.url), 'utf8');

test('parses lessons, notes and questions', () => {
  const c = parse(sample, { id: 'demo', title: 'Demo' });
  assert.equal(c.lessons.length, 2);
  assert.equal(c.lessons[0].notes.split('\n').length, 2);
  assert.equal(stats(c).questions, 6);
});

test('first option stays the right answer after mixing', () => {
  const c = parse(sample, { id: 'demo' });
  const q = c.lessons[0].questions[0];
  assert.equal(q.options[q.answer], 'CPU');
});

test('build is stable', () => {
  assert.deepEqual(parse(sample, { id: 'demo' }), parse(sample, { id: 'demo' }));
});

test('marks doubtful answers', () => {
  const c = parse(sample, { id: 'demo' });
  assert.equal(stats(c).doubt, 1);
});

test('rejects bad lines with the line number', () => {
  assert.throws(() => parse('#1|A\nQ: x|a|b|c'), /line 2: needs 4 different options/);
  assert.throws(() => parse('Q: x|a|b|c|d'), /line 1: question before any # lesson line/);
  assert.throws(() => parse('#1|A\nhello'), /line 2: can't read/);
});
