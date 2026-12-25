// Ready-made React Native quiz screen: practice (instant feedback) or timed mock test,
// then a score, a weak-topics report and the wrong answers with the right ones.
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { pickQuestions, score, weakTopics, wrongAnswers } from './engine';
import type { Course } from './types';

export const colors = { bg: '#F6F7FB', card: '#FFFFFF', primary: '#1F4FD8', text: '#14161C', muted: '#5C6270', good: '#D8F3E0', bad: '#FBDCDC' };

type Props = {
  course: Course;
  mode?: 'practice' | 'mock';
  lessonId?: string;
  mockSize?: number;
  secondsPerQuestion?: number;
  onExit?: () => void;
  labels?: Partial<typeof defaultLabels>;
};

const defaultLabels = { next: 'Next', finish: 'Finish', back: 'Back', score: 'Score', weak: 'Weak topics', rightAnswer: 'Right answer', doubt: 'Check this answer in your notes.', empty: 'No questions found.', question: 'Question', time: 'Time' };

export function QuizScreen({ course, mode = 'practice', lessonId, mockSize = 40, secondsPerQuestion = 60, onExit, labels }: Props) {
  const t = { ...defaultLabels, ...labels };
  const isMock = mode === 'mock';
  const [questions] = useState(() => pickQuestions(course, { mode, lessonId, size: mockSize }));
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<Record<string, number>>({});
  const [done, setDone] = useState(false);
  const [left, setLeft] = useState(questions.length * secondsPerQuestion);

  useEffect(() => {
    if (!isMock || done) return;
    const end = Date.now() + left * 1000;
    const timer = setInterval(() => {
      const remaining = Math.max(0, Math.round((end - Date.now()) / 1000));
      setLeft(remaining);
      if (remaining === 0) setDone(true);
    }, 1000);
    return () => clearInterval(timer);
  }, [isMock, done]);

  if (!questions.length) return <Text style={styles.screen}>{t.empty}</Text>;

  if (done) {
    return (
      <ScrollView contentContainerStyle={styles.screen}>
        <Text style={styles.title}>{t.score}: {score(questions, picked)} / {questions.length}</Text>
        <View style={styles.card}>
          <Text style={styles.title}>{t.weak}</Text>
          {weakTopics(questions, picked).map((r) => (
            <Text key={r.lesson} style={styles.text}>{r.weak ? '⚠️' : '✅'} {r.lesson}: {r.right}/{r.asked}</Text>
          ))}
        </View>
        {wrongAnswers(questions, picked).map((q) => (
          <View key={q.id} style={styles.card}>
            <Text style={styles.text}>{q.text}</Text>
            <Text style={styles.muted}>{t.rightAnswer}: {q.options[q.answer]}</Text>
            {q.doubt && <Text style={styles.muted}>⚠️ {t.doubt}</Text>}
          </View>
        ))}
        {onExit && <Button label={t.back} onPress={onExit} />}
      </ScrollView>
    );
  }

  const q = questions[index];
  const chosen = picked[q.id];
  const answered = chosen !== undefined;
  const last = index === questions.length - 1;

  return (
    <ScrollView contentContainerStyle={styles.screen}>
      <Text style={styles.muted}>
        {t.question} {index + 1} / {questions.length}
        {isMock ? ` · ${t.time} ${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}` : ''}
      </Text>
      <Text style={styles.title}>{q.text}</Text>
      {q.doubt && <Text style={styles.muted}>⚠️ {t.doubt}</Text>}
      {q.options.map((option, i) => {
        let background = colors.card;
        if (!isMock && answered && i === q.answer) background = colors.good;
        else if (!isMock && chosen === i) background = colors.bad;
        return (
          <Pressable
            key={option}
            accessibilityRole="button"
            style={[styles.card, { backgroundColor: background, borderWidth: 2, borderColor: chosen === i ? colors.primary : 'transparent' }]}
            disabled={!isMock && answered}
            onPress={() => setPicked({ ...picked, [q.id]: i })}
          >
            <Text style={styles.text}>{option}</Text>
          </Pressable>
        );
      })}
      <Button label={last ? t.finish : t.next} onPress={() => (last ? setDone(true) : setIndex(index + 1))} />
    </ScrollView>
  );
}

function Button({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable style={styles.button} onPress={onPress} accessibilityRole="button">
      <Text style={styles.buttonText}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { padding: 16, gap: 12, backgroundColor: colors.bg, flexGrow: 1 },
  card: { backgroundColor: colors.card, borderRadius: 12, padding: 16, gap: 6 },
  title: { fontSize: 18, fontWeight: '700', color: colors.text },
  text: { fontSize: 15, color: colors.text },
  muted: { fontSize: 13, color: colors.muted },
  button: { backgroundColor: colors.primary, borderRadius: 10, padding: 14, alignItems: 'center' },
  buttonText: { color: '#fff', fontWeight: '700', fontSize: 15 },
});
