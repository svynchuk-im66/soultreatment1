export type AnswerValue = number | string;

export interface Question {
  id: number;
  text: string;
  options: { value: AnswerValue; label: string }[];
}

/** Те, що сервер віддає інтерфейсу (без ключів підрахунку) */
export interface MethodInfo {
  id: string;
  title: string;
  description: string;
  questions: Question[];
  custom: boolean;
  isPublic: boolean;
  mine: boolean;
  canDelete: boolean;
}
