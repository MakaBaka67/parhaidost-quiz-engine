// Turns the plain-text quiz format (see FORMAT.md) into a Course object.
// The first option on every Q line is the right one; options are then mixed
// with a stable hash, so the right answer's position is the same on every build.

const hash = (s) => [...s].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) >>> 0, 7);

export function parse(text, { id = 'course', title = 'Course' } = {}) {
  const lessons = [];
  text.split(/\r?\n/).forEach((line, i) => {
    const where = `line ${i + 1}`;
    const lesson = lessons.at(-1);
    if (line.startsWith('#')) {
      const [n, name = ''] = line.slice(1).split('|');
      lessons.push({ id: `l${n.trim()}`, title: name.trim() ? `Lesson ${n.trim()}: ${name.trim()}` : `Lesson ${n.trim()}`, notes: '', questions: [] });
    } else if (line.startsWith('- ')) {
      if (!lesson) throw new Error(`${where}: note before any # lesson line`);
      lesson.notes += (lesson.notes ? '\n' : '') + '• ' + line.slice(2);
    } else if (/^Q[:!] /.test(line)) {
      if (!lesson) throw new Error(`${where}: question before any # lesson line`);
      const [q, ...options] = line.slice(3).split('|').map((s) => s.trim());
      if (!q) throw new Error(`${where}: empty question`);
      if (options.length !== 4 || new Set(options).size !== 4) throw new Error(`${where}: needs 4 different options`);
      const qid = `${id}-${lesson.id}-q${lesson.questions.length + 1}`;
      const mixed = [...options].sort((a, b) => hash(qid + a) - hash(qid + b));
      lesson.questions.push({ id: qid, text: q, options: mixed, answer: mixed.indexOf(options[0]), ...(line[1] === '!' && { doubt: true }) });
    } else if (line.trim()) {
      throw new Error(`${where}: can't read "${line.slice(0, 60)}"`);
    }
  });
  return { id, title, lessons };
}

export function stats(course) {
  const qs = course.lessons.flatMap((l) => l.questions);
  return {
    lessons: course.lessons.length,
    questions: qs.length,
    doubt: qs.filter((q) => q.doubt).length,
    answerPositions: [0, 1, 2, 3].map((i) => qs.filter((q) => q.answer === i).length),
  };
}
