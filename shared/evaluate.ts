import type { MethodologyConfig } from './methods.js';
import type { AnswerValue, AnsweredQuestion } from './types.js';

/** Перевіряє відповіді та рахує результат. Повертає null, якщо відповіді неповні чи хибні. */
export function evaluateAnswers(method: MethodologyConfig, answers: Record<string, unknown>) {
  const answered: AnsweredQuestion[] = [];

  for (const question of method.questions) {
    const options = question.options ?? method.options;
    const option = options.find((o) => o.value === answers[question.id]);
    if (!option) return null;
    const answer: AnswerValue = option.value;
    answered.push({ question, answer, pointsEarned: method.scoreQuestion(question, answer) });
  }

  return { answered, ...method.evaluate(answered) };
}
