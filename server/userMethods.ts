import type { MethodData } from './scoring.js';

export const MAX_METHODS_PER_USER = 10;

const text = (value: unknown, max: number) => {
  const result = typeof value === 'string' ? value.trim() : '';
  return result.length > 0 && result.length <= max ? result : null;
};

/** Перевіряє дані з форми та створює методику. Рядок у відповіді — це текст помилки. */
export function buildUserMethod(body: any, code: string): (MethodData & { isPublic: boolean }) | string {
  const title = text(body?.title, 150);
  const description = text(body?.description, 500);
  if (!title || !description) return 'Заповніть назву (до 150 символів) та опис (до 500)';

  const list: unknown[] = Array.isArray(body.questions) ? body.questions : [];
  const questions = list.map((q) => text(q, 300));
  if (questions.length < 3 || questions.length > 50 || questions.includes(null)) {
    return 'Потрібно від 3 до 50 запитань, кожне до 300 символів';
  }

  const results = [0, 1, 2].map((i) => text(body.results?.[i], 2000));
  if (results.includes(null)) return 'Заповніть усі три тексти результатів (до 2000 символів)';

  const n = questions.length;
  const yesNo = body.answerType === 'yesno';
  const options = yesNo
    ? [{ value: 1, label: 'Так' }, { value: 0, label: 'Ні' }]
    : [1, 2, 3, 4, 5].map((value) => ({ value, label: String(value) }));
  const min = yesNo ? 0 : n; // найменший можливий бал
  const span = yesNo ? n : 4 * n; // різниця між найбільшим і найменшим

  return {
    code,
    order: 100,
    title,
    description,
    scoring: 'sum',
    isPublic: body.isPublic === true,
    questions: questions.map((q, i) => ({ id: i + 1, text: q!, options })),
    // Діапазон можливих балів ділиться на три приблизно рівні частини
    ranges: [
      { max: min + Math.floor(span / 3), text: results[0]! },
      { max: min + Math.floor((2 * span) / 3), text: results[1]! },
      { max: min + span, text: results[2]! },
    ],
  };
}
