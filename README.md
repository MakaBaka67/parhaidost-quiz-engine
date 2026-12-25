# ParhaiDost Quiz Engine

The quiz engine behind **ParhaiDost**, an Android exam-prep app for university students in Pakistan.
Teachers or students write MCQs in a plain-text file, the builder checks and converts them, and a
ready React Native screen runs practice sessions and timed mock tests with a weak-topics report.

Built for low-cost phones and people who write content on their phone: no database, no server,
just a text file and a JSON file.

## What's inside

| Part | File | What it does |
| --- | --- | --- |
| Text format | [FORMAT.md](FORMAT.md) | `#` lessons, `-` notes, `Q:` questions with the right answer first |
| Builder | `bin/build.mjs`, `src/parse.mjs` | Validates every line, mixes options with a stable hash, writes JSON |
| Engine | `src/engine.ts` | Picks practice or random mock questions, scores, finds weak lessons |
| Screen | `src/QuizScreen.tsx` | React Native / Expo screen: practice with instant feedback, timed mock, results |

## Quick start

```sh
git clone https://github.com/ahmyabbasi18/parhaidost-quiz-engine
cd parhaidost-quiz-engine
node bin/build.mjs examples/basic-computing.txt examples/basic-computing.json --id demo --title "Basic computing"
npm test
```

Example input ([examples/basic-computing.txt](examples/basic-computing.txt)):

```text
#2|The internet
- DNS turns a name like example.com into an IP address.
Q: What turns a domain name into an IP address?|DNS|HTML|CSS|FTP
Q! Which port does HTTPS use by default?|443|80|21|8080
```

Use the screen in an Expo app:

```tsx
import { QuizScreen } from './parhaidost-quiz-engine/src';
import course from './basic-computing.json';

export default function Mock() {
  return <QuizScreen course={course} mode="mock" mockSize={40} secondsPerQuestion={60} />;
}
```

All on-screen words can be changed through the `labels` prop (for Urdu or Roman Urdu UIs).

## Status

Version 0.1. The format and builder are used to build ParhaiDost's courses. Course content itself
is not part of this repo; the sample file is written for this repo.

## Contributing

Issues and pull requests are welcome. Good first issues are labelled `good first issue`.
Run `npm test` before opening a PR.

## License

MIT, see [LICENSE](LICENSE).
