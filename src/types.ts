export type Question = { id: string; text: string; options: string[]; answer: number; doubt?: boolean };
export type Lesson = { id: string; title: string; notes: string; questions: Question[] };
export type Course = { id: string; title: string; lessons: Lesson[] };
