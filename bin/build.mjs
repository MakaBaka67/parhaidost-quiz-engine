#!/usr/bin/env node
// Usage: node bin/build.mjs <input.txt> <output.json> [--id my-course] [--title "My course"]
import { readFileSync, writeFileSync } from 'node:fs';
import { parse, stats } from '../src/parse.mjs';

const args = process.argv.slice(2);
const flag = (name, fallback) => { const i = args.indexOf(name); return i >= 0 ? args.splice(i, 2)[1] : fallback; };
const id = flag('--id', 'course');
const title = flag('--title', 'Course');
const [input, output] = args;
if (!input || !output) {
  console.error('Usage: node bin/build.mjs <input.txt> <output.json> [--id my-course] [--title "My course"]');
  process.exit(1);
}
try {
  const course = parse(readFileSync(input, 'utf8'), { id, title });
  writeFileSync(output, JSON.stringify(course, null, 1) + '\n');
  const s = stats(course);
  console.log(`${title}: ${s.lessons} lessons, ${s.questions} questions, ${s.doubt} marked doubt, answer positions ${s.answerPositions.join('/')}`);
} catch (e) {
  console.error(`${input}: ${e.message}`);
  process.exit(1);
}
