import type { Answered, MethodData } from './scoring.js';

export const SYSTEM_PROMPT = [
  'Ти уважний помічник на сайті психологічних опитувальників.',
  'Відповідай лише українською, тепло й простими словами, до 200 слів.',
  'Спирайся тільки на надані результати та відповіді.',
  'Не став діагнозів і не називай розладів.',
  'Структура: 1) загальний огляд; 2) сильні сторони; 3) дві-три практичні поради.',
].join(' ');

export function buildPrompt(method: MethodData, portrait: string, answered: Answered[]): string {
  const lines = answered.map((item) =>
    method.scoring === 'sum'
      ? `${item.question.id}. ${item.question.text} Відповідь: ${item.label === String(item.answer) ? `${item.label} з 5` : item.label}`
      : `${item.question.id}. Обрано: ${item.label}`,
  );

  return [
    `Опитувальник: ${method.title}`,
    `Результат за ключем методики: ${portrait.slice(0, 2500)}`,
    'Відповіді:',
    ...lines,
  ].join('\n');
}
