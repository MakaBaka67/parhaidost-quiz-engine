import type { Course, Question } from './types';

export type AskedQuestion = Question & { lesson: string };

export function shuffle<T>(items: T[], random: () => number = Math.random): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Practice keeps lesson order; mock picks `size` random questions. */
export function pickQuestions(course: Course, opts: { mode: 'practice' | 'mock'; lessonId?: string; size?: number; random?: () => number }): AskedQuestion[] {
  const lessons = course.lessons.filter((l) => !opts.lessonId || l.id === opts.lessonId);
  const all = lessons.flatMap((l) => l.questions.map((q) => ({ ...q, lesson: l.title })));
  return opts.mode === 'mock' ? shuffle(all, opts.random).slice(0, opts.size ?? 40) : all;
}

export function score(questions: AskedQuestion[], picked: Record<string, number>) {
  return questions.filter((q) => picked[q.id] === q.answer).length;
}

/** Per-lesson result; a lesson is weak below `threshold` (default 70%). */
export function weakTopics(questions: AskedQuestion[], picked: Record<string, number>, threshold = 0.7) {
  const byLesson = new Map<string, { right: number; asked: number }>();
  for (const q of questions) {
    const row = byLesson.get(q.lesson) ?? { right: 0, asked: 0 };
    row.asked++;
    if (picked[q.id] === q.answer) row.right++;
    byLesson.set(q.lesson, row);
  }
  return [...byLesson].map(([lesson, r]) => ({ lesson, ...r, weak: r.right / r.asked < threshold }));
}

export function wrongAnswers(questions: AskedQuestion[], picked: Record<string, number>) {
  return questions.filter((q) => picked[q.id] !== q.answer);
}
