import type { AnswerValue, Question } from '../shared/types.js';

export interface MethodData {
  code: string;
  order: number;
  title: string;
  description: string;
  questions: Question[];
  scoring: 'sum' | 'styles';
  ranges?: { max: number; text: string }[];
  maxPerStyle?: number;
  styles?: { key: string; label: string; intro: string; keys: string[] }[];
}

export interface Answered {
  question: Question;
  answer: AnswerValue;
  label: string;
}

/** Перевіряє відповіді та рахує результат за даними з бази. null — відповіді неповні чи хибні. */
export function evaluate(method: MethodData, answers: Record<string, unknown>) {
  const answered: Answered[] = [];
  for (const question of method.questions) {
    const option = question.options.find((o) => o.value === answers[question.id]);
    if (!option) return null;
    answered.push({ question, answer: option.value, label: option.label });
  }

  if (method.scoring === 'sum') {
    const total = answered.reduce((sum, item) => sum + Number(item.answer), 0);
    const maxScore = method.questions.reduce((sum, q) => sum + Math.max(...q.options.map((o) => Number(o.value))), 0);
    const ranges = method.ranges!;
    const range = ranges.find((r) => total <= r.max) ?? ranges[ranges.length - 1];
    return { answered, summary: `Ваш підсумковий бал: ${total} із ${maxScore}`, portrait: range.text };
  }

  const max = method.maxPerStyle!;
  const scores = method.styles!.map((style) => ({
    ...style,
    score: answered.filter((a) => style.keys.includes(`${a.question.id}${a.answer}`)).length,
  }));
  const best = Math.max(...scores.map((s) => s.score));
  const leaders = scores.filter((s) => s.score === best);
  const percent = (value: number) => Math.round((value / max) * 100);

  const headline = leaders.length === 1
    ? `Ваш провідний стиль поведінки в конфлікті — ${leaders[0].label} (${best} із ${max}, ${percent(best)}%).`
    : `У вас поєднуються кілька провідних стилів (${leaders.map((s) => s.label).join(', ')}) — кожен по ${best} із ${max} (${percent(best)}%).`;
  const stats = scores.map((s) => `${s.label} — ${percent(s.score)}% (${s.score}/${max})`).join(', ');

  return {
    answered,
    summary: 'Оцінка за 5 стилями поведінки у конфлікті',
    portrait: `${headline} ${leaders.map((s) => s.intro).join(' ')}\n\nСтатистика за стилями: ${stats}.`,
  };
}
